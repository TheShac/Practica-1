import { Router } from "express";
import { auth, authorizeRoles } from "#src/middlewares/auth.middleware.js";
import * as controller from "#src/modules/profesional-apoyo/reporte/controllers/reporte.controller.js";

// Montado en /api/profesional-apoyo
const router = Router();
const sec = [auth, authorizeRoles("Secretaria", "Admin")];

router.get("/reporte-general", ...sec, controller.getReporteGeneral);
router.put("/reporte-general", ...sec, controller.updateReporteGeneral);
router.get("/promedios", ...sec, controller.getPromedios);
router.put("/promedios", ...sec, controller.updatePromedios);
router.get("/export-excel", ...sec, controller.exportReporteGeneralExcel);

export default router;
