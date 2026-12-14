import { Router } from "express";
import { loginLimiter } from "#src/middlewares/rateLimiter.middleware.js";
import { validate } from "#src/middlewares/validate.middleware.js";
import * as controller from "#src/modules/users/auth/controllers/auth.controller.js";
import { loginSchema } from "#src/modules/users/auth/validations/auth.validation.js";

// Montado en /api/auth
const router = Router();

// POST /api/auth/login   → access token + cookie httpOnly con el refresh token
router.post("/login", loginLimiter, validate(loginSchema), controller.login);
// POST /api/auth/refresh → nuevo access token si la sesión sigue activa (body: { idleSeconds })
router.post("/refresh", controller.refresh);
// POST /api/auth/logout  → cierra la sesión
router.post("/logout", controller.logout);

export default router;
