import crypto from 'crypto';
import prisma from '../config/db.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt.js';

/**
 * שירות הרשמת משתמש חדש במערכת
 */
export const registerUser = async ({ email, password, role }) => {
    const existingUser = await prisma.user.findUnique({
        where: { email },
    });

    if (existingUser) {
        const error = new Error('Email is already registered');
        error.statusCode = 409; // Conflict
        throw error;
    }

    const hashedPassword = await hashPassword(password);

    const newUser = await prisma.user.create({
        data: {
            email,
            passwordHash: hashedPassword,
            role: role || 'USER',
        },
        select: {
            id: true,
            email: true,
            role: true,
            createdAt: true,
        },
    });

    return newUser;
};

/**
 * שירות התחברות משתמש ויצירת סשן וטוקנים
 */
export const loginUser = async ({ email, password, userAgent, ipAddress }) => {
    const user = await prisma.user.findUnique({
        where: { email },
    });

    // הודעת שגיאה גנרית להגנה מפני סריקת משתמשים
    if (!user) {
        const error = new Error('Invalid email or password');
        error.statusCode = 401; // Unauthorized
        throw error;
    }

    const isPasswordValid = await comparePassword(password, user.passwordHash);

    if (!isPasswordValid) {
        const error = new Error('Invalid email or password');
        error.statusCode = 401; // Unauthorized
        throw error;
    }

    // יצירת Access Token (15 דקות)
    const accessToken = generateAccessToken({
        userId: user.id,
        role: user.role,
    });

    // יצירת Refresh Token (7 ימים)
    const refreshToken = generateRefreshToken({
        userId: user.id,
    });

    // ערבול ה-Refresh Token ושמירתו ב-DB כסשן פעיל
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 ימים מהיום

    await prisma.refreshToken.create({
        data: {
            tokenHash,
            userId: user.id,
            userAgent: userAgent || null,
            ipAddress: ipAddress || null,
            expiresAt,
        },
    });

    return {
        user: {
            id: user.id,
            email: user.email,
            role: user.role,
        },
        accessToken,
        refreshToken,
    };
};