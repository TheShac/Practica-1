import { Router } from "express";
import { auth } from "#src/middlewares/auth.middleware.js";
import { cambiarClaveLimiter, loginLimiter } from "#src/middlewares/rateLimiter.middleware.js";
import { validate } from "#src/middlewares/validate.middleware.js";
import * as controller from "#src/modules/users/auth/controllers/auth.controller.js";
import { cambiarClaveSchema, loginSchema } from "#src/modules/users/auth/validations/auth.validation.js";

// Montado en /api/auth
const router = Router();

// POST /api/auth/login   → access token + cookie httpOnly con el refresh token
router.post("/login", loginLimiter, validate(loginSchema), controller.login);
// POST /api/auth/refresh → nuevo access token si la sesión sigue activa
router.post("/refresh", controller.refresh);
// POST /api/auth/logout  → cierra la sesión
router.post("/logout", controller.logout);
// PUT  /api/auth/password → el usuario cambia su propia clave
router.put("/password", auth, validate(cambiarClaveSchema), cambiarClaveLimiter, controller.cambiarClave);

export default router;
