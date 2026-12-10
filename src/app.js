import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import { errorHandler } from './middlewares/error_M.js';

const app = express();

// 1. CORS configuration (credentials: true allows HttpOnly cookies)
app.use(
    cors({
        origin: process.env.CLIENT_URL || 'http://localhost:3000',
        credentials: true,
    })
);

// 2. Parse incoming JSON payloads with a size limit to prevent DoS
app.use(express.json({ limit: '10kb' }));

// 3. Parse incoming Cookie headers into req.cookies
app.use(cookieParser());

// 4. Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        service: 'AuthShield',
        timestamp: new Date().toISOString(),
    });
});

// 5. Auth API routes (v1)
app.use('/api/v1/auth', authRoutes);

// 6. Catch-all 404 handler for unknown routes
app.use((req, res, next) => {
    const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
});

// 7. Central error-handling middleware (must always be last)
app.use(errorHandler);

export default app;