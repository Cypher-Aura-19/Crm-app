import express from 'express';
import { login, refreshToken, logout, getMe } from '../controllers/authController.js';
import { validate, loginSchema, refreshTokenSchema } from '../../../utils/validation.js';
import { authenticate } from '../../../middlewares/auth.js';
import { authRateLimit } from '../../../middlewares/security.js';

const router = express.Router();

// Public routes
router.post('/login', authRateLimit, validate(loginSchema), login);
router.post('/refresh', validate(refreshTokenSchema), refreshToken);
router.post('/logout', logout);

// Protected routes
router.get('/me', authenticate, getMe);

export default router;
