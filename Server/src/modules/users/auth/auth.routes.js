import { Router } from 'express';
import { login }  from './auth.controller.js';
import { loginLimiter } from '../../../middlewares/rateLimiter.js';

const router = Router();

// POST /api/auth/login
router.post('/login', loginLimiter, login);

export default router;