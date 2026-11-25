import { Response, Request } from "express";
import { pool } from '../db';
import { generateOTP, hashOTP } from '../utils/otp';
import { sendError, sendResponse } from '../utils/response';
import { createHashCode } from '../utils/createHashCode';
import crypto from "node:crypto";
import { transporter } from '../services/nodemailerServices';

const OTP_EXPIRATION_MINUTES = 5;

export const sendOTPToMail = async (req: Request, res: Response) => {
    const gPendingToken = req.cookies.google_pending_token;
    const pendingTokenHash = createHashCode(0, gPendingToken);
    const user = await (await pool.query(`
        SELECT u.user_name, u.id, gop.provider_email email
        FROM users u
        JOIN google_oauth_pending gop ON u.id = gop.user_id
        WHERE gop.token_hash = $1
        GROUP BY u.user_name, u.id, gop.provider_email
    `, [pendingTokenHash[1]])).rows[0];
    if (!user.id) {
        await pool.query('DELETE FROM google_oauth_pending WHERE token_hash = $1', [pendingTokenHash[1]])
        return sendError(res, 'Unauthorized.', 401);
    }

    const client = await pool.connect();
    let otpId: string | null = null;
    let transactionStarted = false;

    try {
        await client.query('BEGIN');
        transactionStarted = true;

        // Check existing OTP and resend cooldown.
        const existingOTP = await client.query(
            `SELECT created_at
             FROM otp_pending
             WHERE user_id = $1
             FOR UPDATE`,
            [user.id]
        );

        if (existingOTP.rows.length) {
            const createdAt = new Date(
                existingOTP.rows[0].created_at
            ).getTime();

            console.log(createdAt, Date.now())
            const timeGap = (Date.now() - createdAt) / 1000;

            console.log(timeGap)
            if (timeGap < 60) {
                await client.query('ROLLBACK');
                transactionStarted = false;

                return sendError(res, 'Resend OTP is on cooldown.', 429);
            }
        }

        // Generate OTP and challenge.
        const otpChallenge = createHashCode(32);
        const otp = generateOTP();
        const otpHash = hashOTP(otp);

        const expiration = new Date(
            Date.now() + (OTP_EXPIRATION_MINUTES * 60 * 1000)
        );

        // Save OTP.
        await client.query(
            `INSERT INTO otp_pending
                (otp_id, user_id, otp_hash, auth_session_id,
                 expires_at, attempts, created_at)
             VALUES ($1, $2, $3, $4, $5, 0, NOW())
             ON CONFLICT (user_id)
             DO UPDATE SET
                otp_id = EXCLUDED.otp_id,
                otp_hash = EXCLUDED.otp_hash,
                expires_at = EXCLUDED.expires_at,
                attempts = 0,
                created_at = NOW()`,
            [
                otpChallenge[1],
                user.id,
                otpHash,
                pendingTokenHash[1],
                expiration
            ]
        );

        // Commit before sending the email.
        await client.query('COMMIT');
        transactionStarted = false;

        // Construct your existing HTML email here.
        const html = `
            <div style="background:#f4f4f4; padding:2rem; font-family:Arial,sans-serif;">
                <div style="max-width:560px; margin:0 auto; background:#ffffff; border-radius:8px; overflow:hidden; border:1px solid #e0e0e0;">

                    <div style="background:#185FA5; padding:1.5rem 2rem;">
                        <span style="color:#E6F1FB; font-size:20px; font-weight:600;">Landspot</span>
                    </div>

                    <div style="padding:2rem;">
                        <p style="font-size:20px; font-weight:600; color:#111; margin:0 0 1rem;">
                            Verify your email address
                        </p>

                        <p style="font-size:14px; color:#666; line-height:1.7; margin:0 0 1.5rem;">
                            Hello ${user.user_name}!
                            Please use the verification code below to verify your email address.
                        </p>

                        <div style="background:#f4f8fc; border:1px solid #d6e5f5; border-radius:8px; padding:1.5rem; text-align:center; margin:0 0 1.5rem;">
                            <p style="font-size:11px; font-weight:600; color:#666; text-transform:uppercase; letter-spacing:0.08em; margin:0 0 12px;">
                                Your verification code
                            </p>

                            <p style="font-size:32px; font-weight:700; color:#185FA5; letter-spacing:8px; margin:0;">
                                ${otp}
                            </p>
                        </div>

                        <p style="font-size:13px; color:#666; line-height:1.7; margin:0 0 1.5rem;">
                            This verification code will expire in
                            <strong style="color:#111;">${OTP_EXPIRATION_MINUTES} minutes</strong>.
                        </p>

                        <hr style="border:none; border-top:1px solid #e0e0e0; margin:1.25rem 0;" />

                        <p style="font-size:11px; font-weight:600; color:#999; text-transform:uppercase; letter-spacing:0.06em; margin:0 0 8px;">
                            Security reminder
                        </p>

                        <div style="background:#f9f9f9; border-left:3px solid #185FA5; border-radius:0 6px 6px 0; padding:1rem 1.25rem; font-size:13px; line-height:1.7; color:#555;">
                            Never share your verification code with anyone.
                            If you did not request this code, you can safely ignore this email.
                        </div>
                    </div>

                    <div style="padding:1rem 2rem; border-top:1px solid #e0e0e0;">
                        <p style="font-size:12px; color:#999; margin:0 0 6px;">
                            This message was sent via
                            <a href="https://landspot.vercel.app" style="color:#378ADD; text-decoration:none;">
                                Landspot
                            </a>.
                        </p>

                        <p style="font-size:12px; color:#999; margin:0;">
                            This is an automated message. Please do not reply directly.
                        </p>
                    </div>

                </div>
            </div>
        `;
        let mailInfo;
        try {
            mailInfo = await transporter.sendMail({
                from: {
                    name: 'Landspot',
                    address: process.env.EMAIL_USER!
                },
                to: user.email,
                subject: 'OTP Verification Code - Landspot',
                html
            });

        } catch (mailError) {
            // Remove the OTP that was not successfully submitted.
            await pool.query(
                `DELETE FROM otp_pending
                 WHERE otp_id = $1
                   AND user_id = $2`,
                [otpId, user.id]
            );

            return sendError(res, 'Unable to send the verification email. Please try again later.', 502 );
        }

        const accepted = mailInfo.accepted?.some(
            (recipient: string) =>
                recipient.toLowerCase() === user.email.toLowerCase()
        );

        if (!accepted) {
            await pool.query(
                `DELETE FROM otp_pending
                 WHERE otp_id = $1
                   AND user_id = $2`,
                [otpId, user.id]
            );

            return sendError(
                res,
                'The email server did not accept the recipient.',
                502
            );
        }

        // Only issue the challenge cookie after SMTP acceptance.
        res.cookie('otp_challenge', otpChallenge[0], {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 10 * 60 * 1000,
            path: '/'
        });

        return sendResponse(res, "Email Sent");
    } catch (error) {
        if (transactionStarted) {
            await client.query('ROLLBACK');
        }

        console.error('OTP generation error:', error);

        return sendError(
            res,
            'An error occurred while generating the OTP.',
            500
        );

    } finally {
        client.release();
    }
};

export const confirmOTP = async (req: Request, res: Response) => {
    try {
        const challengeToken = req.cookies.otp_challenge;
        if (!challengeToken) return sendError(res, "Verification session expired");

        const stateHash = createHashCode(0, challengeToken);
        const result = await pool.query(`
                SELECT * FROM otp_pending WHERE otp_id = $1;
            `, [stateHash[1]]);

        if (!result.rows.length) return sendError(res, "Invalid verification session");

        const pending = result.rows[0];
        if (new Date(pending.expires_at).getTime() <= Date.now()) {
            await pool.query(`
                    DELETE FROM otp_pending WHERE otp_id = $1;
                `, [pending.otp_id]);

            sendError(res, "OTP has expired");
        }
        const submittedHash = crypto.createHmac('sha256', process.env.OTP_HASH_SECRET!).update(req.body.otp).digest('hex');
        const submittedBuffer = Buffer.from(submittedHash, 'hex');
        const storedBuffer = Buffer.from(pending.otp_hash, 'hex');
        const isValid = crypto.timingSafeEqual(submittedBuffer, storedBuffer);
        if (isValid) {
            return sendResponse(res, true);
        }
        
        await pool.query(`
            UPDATE otp_pending
            SET attempts = attempts + 1
            WHERE otp_id = $1;
        `, [stateHash[1]]);
        sendError(res, "OTP is not valid!");
    } catch (error) {
        sendError(res, "OTP can't send");
        throw error;
    }
}

