import { Router } from "express";
import { auth, authorizeRoles } from "#src/middlewares/auth.middleware.js";
import * as controller from "#src/modules/profesional-apoyo/ficha/controllers/ficha.controller.js";

// Montado en /api/ficha
const router = Router();
const sec = [auth, authorizeRoles("Secretaria", "Admin")];

// Rutas con segmento fijo ANTES de la dinámica pura /:usuarioId
router.get("/:usuarioId/export-magister", ...sec, controller.exportFichaAcademicaMagisterExcel);
router.get("/:usuarioId/export", ...sec, controller.exportFichaAcademicaExcel);
router.get("/:usuarioId", ...sec, controller.getFichaAcademica);

export default router;
