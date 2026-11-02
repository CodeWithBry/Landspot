import { Request, Response } from 'express'
import { sendError, sendResponse } from '../utils/response';
import { pool } from '../db';
import bcrypt from 'bcryptjs';

export const getUserSettings = async (req: Request, res: Response) => {
    try {
        const userId = req.user!.userId;
        const query = `
            SELECT
                us.setting_id,
                us.user_id,
                us.profile_visibility,
                us.show_email,
                us.show_phone_number,
                us.show_favorites,
                us.allow_following,
                us.active_status,
                COALESCE(
                    json_agg(
                        json_build_object(
                            'login_id', lh.login_id,
                            'user_id', lh.user_id,
                            'login_time', lh.login_time
                        )
                        ORDER BY lh.login_time DESC
                    ) FILTER (WHERE lh.login_id IS NOT NULL),
                    '[]'::json
                ) AS login_history
            FROM user_settings us
            LEFT JOIN login_history lh
                ON lh.user_id = us.user_id
            WHERE us.user_id = $1
            GROUP BY
                us.setting_id,
                us.user_id,
                us.profile_visibility,
                us.show_email,
                us.show_phone_number,
                us.show_favorites,
                us.allow_following,
                us.active_status;
        `;
        const result = await pool.query(query, [userId]);
        console.log(userId)
        if (result?.rows[0]) {
            sendResponse(res, result.rows[0]);
            return;
        }

        sendError(res, "Failed to get user settings.");
        return;
    } catch (error) {
        if (error instanceof Error) sendError(res, error.message);
        throw error;
    }
};

export const updateUserSettings = async (req: Request, res: Response) => {
    try {
        let {
            setting_id,
            profile_visibility,
            show_email,
            show_phone_number,
            show_favorites,
            allow_following,
            active_status
        } = req.body;
        const userId = req.user!.userId;
        const result = await pool.query(
            `INSERT INTO user_settings (
                user_id,
                profile_visibility,
                show_email,
                show_phone_number,
                show_favorites,
                allow_following,
                active_status
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7)

            ON CONFLICT (user_id)
            DO UPDATE SET
                profile_visibility = EXCLUDED.profile_visibility,
                show_email = EXCLUDED.show_email,
                show_phone_number = EXCLUDED.show_phone_number,
                show_favorites = EXCLUDED.show_favorites,
                allow_following = EXCLUDED.allow_following,
                active_status = EXCLUDED.active_status

            RETURNING *;`,
            [
                userId,
                profile_visibility,
                show_email,
                show_phone_number,
                show_favorites,
                allow_following,
                active_status
            ]
        );
        if (result.rows[0]) {
            sendResponse(res, { message: "Success" });
            return;
        }

        sendError(res, "Failed to update settings.");
        return;
    } catch (error) {
        if (error instanceof Error) sendError(res, error.message);
        throw error;
    }
};

export const restoreToDefault = async (req: Request, res: Response) => {
    try {
        const {
            setting_id,
            user_id,
            profile_visibility,
            show_email,
            show_phone_number,
            show_favorites,
            allow_following,
            active_status
        } = req.body;
        const userId = req.user!.userId;
        const query = `
            UPDATE user_settings
            SET profile_visibility = 'public',
                show_email = TRUE,
                show_phone_number = TRUE,
                show_favorites = TRUE,
                allow_following = TRUE,
                active_status = 'Active'
            WHERE user_id = $1
            RETURNING *;
        `;
        const result = await pool.query(query, [
            userId,
            setting_id,
            user_id,
            profile_visibility,
            show_email,
            show_phone_number,
            show_favorites,
            allow_following,
            active_status
        ]);
        if (result.rows[0].length == 0) {
            sendResponse(res, { message: "Success" });
            return;
        }

        sendError(res, "Failed to update settings.");
        return;
    } catch (error) {
        if (error instanceof Error) sendError(res, error.message);
        throw error;
    }
}

export const checkPassword = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const getUserByEmail = await pool.query(`SELECT password_hash FROM users WHERE email = $1`, [email]);
        const user = getUserByEmail.rows[0];

        if (!user) {
            console.log(user, email)
            return sendError(res, "Account does not exist!");
        }

        const matchHashPassword = await bcrypt.compare(password, user.password_hash);

        if (!matchHashPassword) {
            return sendError(res, 'Password is not correct!');
        }

        return sendResponse(res, true);
    } catch (error) {
        if (error instanceof Error) sendError(res, error.message);
        throw error;
    }
};

export const changePassword = async (req: Request, res: Response) => {

    try {
        const { email, password } = req.body;
        const createHashPassword = await bcrypt.hash(password, 12);
        const query = `
            UPDATE users
            SET password_hash = $1
            WHERE email = $2
            RETURNING email;
        `;
        const result = await pool.query(query, [createHashPassword, email]);
        if (result.rows[0]) {
            return sendResponse(res, { message: "Password changed successfully." });
        }

        return sendError(res, "Unsuccessful.");
    } catch (error) {
        if (error instanceof Error) sendError(res, error.message);
        throw error;
    }
}

export const getLoginHistory = async (req: Request, res: Response) => {
    try {
        const data = (await pool.query(`SELECT * FROM login_history WHERE user_id = $1`, [req.user!.userId])).rows;
        sendResponse(res, data);
    } catch (error) {
        if (error instanceof Error) sendError(res, error.message);
        throw error;
    }
}