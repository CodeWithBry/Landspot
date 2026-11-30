import { CookieOptions, Request, Response } from "express"
import { googleClient } from '../services/googleOAuthService';
import { createHashCode } from '../utils/createHashCode';
import { sendError, sendResponse } from '../utils/response';
import { pool } from "../db";
import { signToken } from "../utils/jwt";
import bcrypt from "bcryptjs"
import { createUserSetting } from "./settings.controller";
import { clearCookieOptions, cookieOptions } from "../utils/otp";

const frontendUrl = process.env.FRONTEND_URL!;


export const linkGoogleAccount = async (req: Request, res: Response) => {
    const { purpose } = req.body;
    const client = await pool.connect();
    try {
        const pendingToken = req.cookies.google_pending_token;

        if (!pendingToken) {
            console.log("ERROR GOOGLE LINKING SESSION EXPIRED")
            return sendError(res, 'Google linking session expired', 401);
        }

        const [_, pendingTokenHash] = createHashCode(0, pendingToken);
        await client.query('BEGIN'); // begin quering

        // Retrieve the temporary Google identity.
        const pendingGoogle = await client.query(
            `SELECT provider_user_id, provider_email
             FROM google_oauth_pending
             WHERE token_hash = $1
             AND purpose = 'link'
             AND expires_at > NOW()
             FOR UPDATE`,
            [pendingTokenHash]
        );

        if (!pendingGoogle.rows.length) {
            console.log("ERROR: Google linking session expired or invalid")
            return sendError(res, 'Google linking session expired or invalid', 401);
        }

        // Check whether another Landspot account already owns this Google identity.
        const { provider_user_id, provider_email } = pendingGoogle.rows[0];

        // Retrieve the authenticated Landspot user's email.
        const existingUser = await client.query(
            `SELECT id, email
             FROM users
             WHERE id = $1`,
            [req.user!.userId]
        );

        if (!existingUser.rows.length) {
            console.log("ERROR: ")
            await client.query('DELETE FROM google_oauth_pending WHERE provider_user_id = $1', [provider_user_id]);
            return sendError(res, 'Landspot account not found', 404);
        }

        if (purpose == "change-link") {
            await client.query(`
                UPDATE user_auth_providers
                SET provider_email = $1
                WHERE user_id = $2`, [provider_email, req.user!.userId]);
        } else if (purpose == "link") {
            await client.query(
                `INSERT INTO user_auth_providers
                    (user_id, provider, provider_user_id, provider_email)
                 VALUES ($1, $2, $3, $4)`,
                [
                    req.user!.userId,
                    'google',
                    provider_user_id,
                    provider_email
                ]
            );
        }

        // Consume the temporary linking transaction.
        await client.query(
            `DELETE FROM google_oauth_pending
             WHERE token_hash = $1`,
            [pendingTokenHash]
        );
        const getUserById = await pool.query(`SELECT id, user_name, email, role, created_at FROM users WHERE id = $1`, [req.user!.userId]);

        await client.query('COMMIT');

        res.clearCookie('google_pending_token', clearCookieOptions);

        sendResponse(res, { user: { ...getUserById.rows[0] } });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Google linking error:', error);
        return sendError(res, 'Failed to connect Google account', 500);

    } finally {
        client.release();
    }
};

export const cancelLinkAccount = async (req: Request, res: Response) => {
    try {
        const pendingToken = req.cookies.google_pending_token;
        const hashToken = createHashCode(0, pendingToken);
        const isDeleted = (await pool.query(`
            DELETE FROM google_oauth_pending
            WHERE token_hash = $1
            RETURNING token_hash;    
        `, [hashToken[1]])).rows;
        
        if(!isDeleted.length) return sendError(res, "Delete unsuccessful.");
        sendResponse(res, "Deleted successfully!");
    } catch (error) {
        console.log(error);
        return sendError(res, 'Google authentication failed', 500);
    }
}

export const googleCallBack = async (req: Request, res: Response) => {
    try {
        const { code, state, error: googleError } = req.query;
        if (googleError) {
            return res.redirect(`${frontendUrl}/login?error=google_denied`);
        }
        const cookieState = req.cookies.google_oauth_state;
        res.clearCookie('google_oauth_state', { ...clearCookieOptions, sameSite: 'lax' });
        if (typeof state !== 'string' || !cookieState || state !== cookieState) return sendError(res, 'Invalid OAuth state', 403);

        const hashCode = createHashCode(32, state);
        const validState = await pool.query(
            `DELETE FROM oauth_states
                WHERE state_hash = $1
                AND expires_at > NOW()
                RETURNING state_hash, user_id, purpose`,
            [hashCode[1]]
        );

        if (!validState.rows.length) {
            return sendError(res, 'OAuth transaction expired', 403);
        } else if (typeof code !== 'string') {
            return sendError(res, 'Missing authorization code', 400);
        }

        // Exchange authorization code for Google tokens
        const { tokens } = await googleClient.getToken(code);

        if (!tokens.id_token) {
            console.log('Google ID token missing')
            return sendError(res, 'Google ID token missing', 401);
        }

        // Verify the Google ID token
        const ticket = await googleClient.verifyIdToken({
            idToken: tokens.id_token,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();

        if (!payload?.sub || !payload.email || payload.email_verified !== true) {
            sendError(res, 'Invalid Google account', 401);
            return res.redirect(process.env.FRONTEND_URL + '/settings?tab=Security');
        }

        const { sub, email } = payload;
        const connectedGoogleAccount = await pool.query( //returns user that is already connected to google
            `SELECT uap.*, u.role
                FROM user_auth_providers uap
                JOIN users u ON u.id = uap.user_id
                WHERE uap.provider = $1 AND u.id = uap.user_id AND (u.email = $2 OR uap.provider_email = $2)`,
            ['google', email]
        );

        // The gmail payload is equal to email provided in user_auth_provider
        if (email?.toLowerCase() == connectedGoogleAccount.rows[0]?.provider_email?.toLowerCase() && validState.rows[0].purpose != "login") {
            return res.redirect(`${process.env.FRONTEND_URL}/settings?tab=Security&error="Email is already verified!"`);
        }

        // Check: Does the Google email already exist in Landspot?
        const existingUser = (await pool.query(
            `SELECT id, email
                FROM users
                WHERE LOWER(email) = LOWER($1)`,
            [email]
        )).rows;

        //if not exist, the token_auth is to register another account
        const purpose = existingUser.length ? 'link' : 'register'; 
        const [pendingToken, pendingTokenHash] = createHashCode(32);
        if (validState.rows[0]?.user_id  || existingUser.length || connectedGoogleAccount.rows.length) {
            await pool.query(
                `INSERT INTO google_oauth_pending
                    (user_id, token_hash, provider_user_id, provider_email,
                    purpose, expires_at)
                    VALUES ($1, $2, $3, $4, $5, NOW() + INTERVAL '1 day')`,
                [validState.rows[0].user_id || existingUser[0].id || connectedGoogleAccount.rows[0].id, pendingTokenHash, sub, email, existingUser.length ? "link" : "login"]
            );
        } else {
            await pool.query(
                `INSERT INTO google_oauth_pending
                    (token_hash, provider_user_id, provider_email,
                    purpose, expires_at)
                    VALUES ($1, $2, $3, $4, NOW() + INTERVAL '1 day')`,
                [pendingTokenHash, sub, email, purpose]
            );
        }

        res.cookie('google_pending_token', pendingToken, { ...cookieOptions, maxAge: 24 * 60 * 60 * 1000 });

        // If user_auth_provider and for login and there is an existing user whose payload_email = users_email
        if (connectedGoogleAccount.rows.length && existingUser.length && connectedGoogleAccount.rows[0].provider_email.toLowerCase() != existingUser[0].email.toLowerCase() && validState.rows[0].purpose == "login") {
            return res.redirect(`${process.env.FRONTEND_URL}/login?error="Account has different verified gmail account."`);
        }

        // Scenario 1: The gmail is already verified and you need to change the verified gmail
        if (validState.rows[0].purpose == "change-link") {
            return res.redirect(`${process.env.FRONTEND_URL}/settings?googleLink=change-link&googleMail=${email}&tab=Security`);
        }
        // Scenario 2: If email = gmail and gmail is not linked + another gmail is already linked
        else if (existingUser.length && purpose == "link" && !validState.rows[0].user_id && !connectedGoogleAccount.rows.length) {
            const user = existingUser[0];
            const sessionId = crypto.randomUUID();
            const accessToken = signToken({
                userId: user.id,
                role: user.role,
                sessionId
            });
            res.cookie("access_token", accessToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
            return res.redirect(`${frontendUrl}/login?googleLink=pending`);
        }
        // Scenario 3: already logged in and link only
        else if (purpose == "link" && validState.rows[0].user_id) {
            return res.redirect(`${process.env.FRONTEND_URL}/settings?googleLink=link&googleMail=${email}&tab=Security`);
        }
        // Scenario 4: The gmail is verified and it only needs to log in
        else if (connectedGoogleAccount.rows.length && validState.rows[0].purpose == "login") {
            const user = connectedGoogleAccount.rows[0];
            const sessionId = crypto.randomUUID();
            const accessToken = signToken({
                userId: user.user_id,
                role: user.role,
                sessionId
            });

            const [refreshToken, refreshTokenHash] = createHashCode(64);
            await pool.query("DELETE FROM google_oauth_pending WHERE token_hash = $1", [pendingTokenHash]);
            await pool.query(
                `INSERT INTO auth_sessions (session_id, user_id, refresh_token_hash, user_agent, ip_address, expires_at)
                    VALUES ($1, $2, $3, $4, $5, NOW() + INTERVAL '30 days');`,
                [
                    sessionId,
                    user.user_id,
                    refreshTokenHash,
                    req.get('user-agent') || null,
                    req.ip
                ]
            );
            res.cookie('access_token', accessToken, cookieOptions);
            res.cookie('refresh_token', refreshToken, cookieOptions);

            return res.redirect(`${frontendUrl}/`);
        }

        // Scenario 3: New Google email.
        return res.redirect(`${frontendUrl}/signup?method=google`);
    } catch (error) {
        console.log(error)
        return sendError(res, 'Google authentication failed', 500);
    }
};

export const googleLogIn = async (req: Request, res: Response) => {
    try {
        const [state, stateHash] = createHashCode(32);
        await pool.query(
            `INSERT INTO oauth_states (state_hash, purpose, expires_at)
             VALUES ($1, $2, NOW() + INTERVAL '10 minutes')`,
            [stateHash, "login"]
        );
        res.cookie('google_oauth_state', state, { ...cookieOptions, maxAge: 10 * 60 * 1000 });

        if (typeof state == "string") {
            const authUrl = googleClient.generateAuthUrl({
                access_type: 'online',
                scope: [
                    'openid',
                    'email',
                    'profile'
                ],
                state
            });

            return res.redirect(authUrl);
        }
    } catch (error) {
        console.error('Google login error:', error);
        return sendError(res, 'Unable to start Google login', 500);
    }
};

export const registerWithGoogle = async (req: Request, res: Response) => {
    const { username, role, password } = req.body;
    const client = await pool.connect();
    try {
        const pendingToken = req.cookies.google_pending_token;
        if (!pendingToken) {
            console.log("ERROR GOOGLE LINKING SESSION EXPIRED")
            return sendError(res, 'Google linking session expired', 401);
        }
        const pendingTokenHash = createHashCode(32, pendingToken);
        await client.query('BEGIN'); // begin quering
        const pendingGoogle = (await client.query(
            `SELECT provider_user_id, provider_email
             FROM google_oauth_pending
             WHERE token_hash = $1
             AND purpose = 'register'
             AND expires_at > NOW()
             FOR UPDATE`,
            [pendingTokenHash[1]]
        )).rows;

        if (!pendingGoogle.length) {
            await client.query('ROLLBACK');
            client.release();
            return sendError(res, 'Google registration session expired or invalid', 401);
        }

        const { provider_user_id, provider_email } = pendingGoogle[0];
        const createHashPassword = await bcrypt.hash(password, 12);
        const newUser = (await client.query(`
            INSERT INTO users (user_name, email, id, role, password_hash)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING user_name, email, id, role;
        `, [username.trim(), provider_email, crypto.randomUUID(), role, createHashPassword])).rows[0];

        await client.query(`
                INSERT INTO profiles (user_id, user_name, email, role)
                VALUES ($1, $2, $3, $4);
            `, [newUser.id, username, newUser.email, role])
        await client.query(
            `INSERT INTO user_auth_providers
                (user_id, provider, provider_user_id, provider_email)
                VALUES ($1, $2, $3, $4)`,
            [newUser.id, 'google', provider_user_id, provider_email]
        );
        await createUserSetting(client, newUser.id, res);

        const [refreshToken] = createHashCode(64);
        const sessionId = crypto.randomUUID();
        const accessToken = signToken({
            userId: newUser.id,
            role: newUser.role,
            sessionId
        });

        res.cookie('access_token', accessToken, { ...cookieOptions, maxAge: 15 * 60 * 1000 });
        res.cookie('refresh_token', refreshToken, { ...cookieOptions, maxAge: 30 * 24 * 60 * 60 * 1000 });
        res.clearCookie('google_pending_token', clearCookieOptions);

        await client.query(
            `DELETE FROM google_oauth_pending
             WHERE token_hash = $1`,
            [pendingTokenHash[1]]);

        sendResponse(res, newUser);
        await client.query("COMMIT");
    } catch (error) {
        await client.query("ROLLBACK");
        if (error instanceof Error) sendError(res, error.message);
        throw error;
    } finally {
        client.release();
    }
}

export const linkWithGoogle = async (req: Request, res: Response) => {
    try {
        const { purpose } = req.params;
        const [state, stateHash] = createHashCode(32);
        const user = await pool.query(`SELECT id, user_name, email FROM users WHERE id = $1`, [req.user!.userId]);

        if (!user.rows.length) {
            return sendError(res, 'No email provided!');
        }

        await pool.query(
            `INSERT INTO oauth_states (state_hash, user_id, purpose, expires_at)
             VALUES ($1, $2, $3, NOW() + INTERVAL '10 minutes')`,
            [stateHash, req.user!.userId, purpose]
        );

        const isProduction = process.env.NODE_ENV === 'production';

        res.cookie('google_oauth_state', state, {
            httpOnly: true,
            secure: isProduction,
            sameSite: 'lax',
            maxAge: 10 * 60 * 1000,
            path: '/'
        });

        if (typeof state == "string") {
            const authUrl = googleClient.generateAuthUrl({
                access_type: 'online',
                scope: [
                    'openid',
                    'email',
                    'profile'
                ],
                state
            });

            return res.redirect(authUrl);
        }
    } catch (error) {
        console.error('Google login error:', error);
        return sendError(res, 'Unable to start Google login', 500);
    }
};

export const cancelGoogleConfirmation = async (req: Request, res: Response) => {
    try {
        const googleToken = req.cookies.google_pending_token;
        const googleTokenHash = createHashCode(0, googleToken);

        res.clearCookie('google_pending_token', clearCookieOptions);
        res.clearCookie('google_pending_token', clearCookieOptions);

        await pool.query(`DELETE FROM google_oauth_pending WHERE token_hash = $1`, [googleTokenHash[1]]);
        sendResponse(res, true);
    } catch (error) {
        sendError(res, "OTP can't send");
        console.log("ERROR: " + error);
        throw error;
    }
}