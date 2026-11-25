import crypto from 'crypto';
import { CookieOptions } from 'express';

const OTP_SECRET = process.env.OTP_HASH_SECRET;
const isProduction = process.env.NODE_ENV === 'production';
export const cookieOptions: CookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/'
}
export const clearCookieOptions: CookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/'
}

if (!OTP_SECRET) {
    throw new Error('OTP_HASH_SECRET is not configured.');
}

// Generate a cryptographically secure 6-digit OTP
export const generateOTP = (): string => {
    return crypto.randomInt(0, 1_000_000)
        .toString()
        .padStart(6, '0');
};

// Hash OTP using HMAC-SHA256
export const hashOTP = (otp: string): string => {
    if (!OTP_SECRET) {
        throw new Error('OTP_HASH_SECRET is missing.');
    }

    return crypto
        .createHmac('sha256', OTP_SECRET)
        .update(otp)
        .digest('hex');
};

// Compare OTP hashes securely
export const compareOTP = (
    submittedOTP: string,
    storedHash: string
): boolean => {
    const submittedHash = Buffer.from(
        hashOTP(submittedOTP),
        'hex'
    );

    const originalHash = Buffer.from(storedHash, 'hex');

    if (submittedHash.length !== originalHash.length) {
        return false;
    }

    return crypto.timingSafeEqual(
        submittedHash,
        originalHash
    );
};
