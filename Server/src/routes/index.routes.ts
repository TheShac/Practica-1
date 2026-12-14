import { Router } from "express";

import publicPortal from "#src/routes/portals/public.routes.js";
import adminPortal from "#src/routes/portals/admin.routes.js";
import academicoPortal from "#src/routes/portals/academico.routes.js";
import profesionalApoyoPortal from "#src/routes/portals/profesional-apoyo.routes.js";

// Recursos compartidos entre académico y secretaria
import categoriaRoutes from "#src/modules/categorias/routes/categorias.routes.js";
import notificacionRoutes from "#src/modules/profesional-apoyo/notificacion/routes/notificacion.routes.js";

const router = Router();

router.use("/categorias", categoriaRoutes);
router.use("/notificaciones", notificacionRoutes);

router.use(publicPortal);
router.use(adminPortal);
router.use(academicoPortal);
router.use(profesionalApoyoPortal);

export default router;
