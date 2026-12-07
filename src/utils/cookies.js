export const REFRESH_TOKEN_COOKIE_NAME = 'refreshToken';

const BASE_COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api/v1/auth',
};

/**
 * Attaches the Refresh Token to the response as a hardened HttpOnly cookie
 */
export const setRefreshTokenCookie = (res, refreshToken) => {
    /* [3 Parameters Of Cookie] Name, Value token, Options */
    res.cookie(REFRESH_TOKEN_COOKIE_NAME, refreshToken, {
        ...BASE_COOKIE_OPTIONS,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
    });
};

/**
 * Clears the Refresh Token cookie during logout or token revocation
 */
export const clearRefreshTokenCookie = (res) => {
    res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, BASE_COOKIE_OPTIONS);
};