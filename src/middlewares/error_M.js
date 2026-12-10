/** Central Express error-handling middleware (must keep all 4 parameters) */
export const errorHandler = (err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const status = statusCode >= 400 && statusCode < 500 ? 'fail' : 'error';
    const isProduction = process.env.NODE_ENV === 'production';

    // Log server errors or any error during development for debugging
    if (!isProduction || statusCode === 500) {
        console.error('[Error]:', err);
    }

    // Never leak raw internal server errors to clients in production
    const message =
        statusCode === 500 && isProduction
            ? 'Internal server error'
            : err.message || 'Something went wrong';

    return res.status(statusCode).json({
        status,
        message,
    });
};