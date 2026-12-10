import { Router } from 'express';
import { register, login } from '../controllers/authController.js';
import { validate } from '../middlewares/validate_M.js';
import { registerSchema, loginSchema } from '../validators/authValidator.js';

const router = Router();

// POST /api/v1/auth/register
router.post('/register', validate(registerSchema), register);

// POST /api/v1/auth/login
router.post('/login', validate(loginSchema), login);

export default router;