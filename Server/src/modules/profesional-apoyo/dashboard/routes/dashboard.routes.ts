import { Router } from "express";
import { auth, authorizeRoles } from "#src/middlewares/auth.middleware.js";
import * as controller from "#src/modules/profesional-apoyo/dashboard/controllers/dashboard.controller.js";

// Montado en /api/home-profesional
const router = Router();

// GET /api/home-profesional/actualizaciones
router.get("/actualizaciones", auth, authorizeRoles("Secretaria"), controller.getActualizaciones);

export default router;
