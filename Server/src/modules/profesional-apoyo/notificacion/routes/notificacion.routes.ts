import { Router } from "express";
import { auth, authorizeRoles } from "#src/middlewares/auth.middleware.js";
import { validate } from "#src/middlewares/validate.middleware.js";
import * as controller from "#src/modules/profesional-apoyo/notificacion/controllers/notificacion.controller.js";
import { enviarNotificacionSchema } from "#src/modules/profesional-apoyo/notificacion/validations/notificacion.validation.js";

// Montado en /api/notificaciones
const router = Router();
const sec = [auth, authorizeRoles("Secretaria")];
const aca = [auth, authorizeRoles("Academico")];

// ── Rutas fijas antes de dinámicas ────────────────────────────────────────
router.get("/enviadas", ...sec, controller.listarEnviadas);
router.get("/mis", ...aca, controller.misNotificaciones);
router.get("/no-leidas", ...aca, controller.contarNoLeidas);

// ── Rutas dinámicas ───────────────────────────────────────────────────────
router.post("/", ...sec, validate(enviarNotificacionSchema), controller.enviarNotificacion);
router.delete("/:id", ...sec, controller.eliminarNotificacion);
router.put("/:id/leida", ...aca, controller.marcarNotificacionLeida);

export default router;
