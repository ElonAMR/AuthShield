import { registerUser, loginUser } from '../services/authService.js';
import { setRefreshTokenCookie } from '../utils/cookies.js';

/**
 * Handles user registration requests
 * POST /api/v1/auth/register
 */
export const register = async (req, res, next) => {
    try {
        const { email, password, role } = req.body;

        const user = await registerUser({ email, password, role });

        return res.status(201).json({
            status: 'success',
            message: 'User registered successfully',
            data: {
                user,
            },
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Handles user login requests, sets the Refresh Token cookie, and returns the Access Token
 * POST /api/v1/auth/login
 */
export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const userAgent = req.headers['user-agent'];
        const ipAddress = req.ip;

        const { user, accessToken, refreshToken } = await loginUser({
            email,
            password,
            userAgent,
            ipAddress,
        });

        setRefreshTokenCookie(res, refreshToken);

        return res.status(200).json({
            status: 'success',
            message: 'Logged in successfully',
            data: {
                user,
                accessToken,
            },
        });
    } catch (error) {
        next(error);
    }
};