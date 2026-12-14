import { Router } from "express";

import reporteRoutes from "#src/modules/profesional-apoyo/reporte/routes/reporte.routes.js";
import fichaRoutes from "#src/modules/profesional-apoyo/ficha/routes/ficha.routes.js";
import dashboardRoutes from "#src/modules/profesional-apoyo/dashboard/routes/dashboard.routes.js";

import { secretariaRouter as tesisRouter } from "#src/modules/tesis/routes/tesis.routes.js";
import { secretariaRouter as publicacionesRouter } from "#src/modules/publicaciones/routes/publicaciones.routes.js";
import { secretariaRouter as libroRouter } from "#src/modules/libros/libro/routes/libro.routes.js";
import { secretariaRouter as capLibroRouter } from "#src/modules/libros/cap-libro/routes/cap-libro.routes.js";
import { secretariaRouter as investigacionRouter } from "#src/modules/investigacion/routes/investigacion.routes.js";
import { secretariaRouter as patenteRouter } from "#src/modules/patente/routes/patente.routes.js";
import { secretariaRouter as proyectoRouter } from "#src/modules/proyectos-intervenciones/routes/proyecto-intervencion.routes.js";
import { secretariaRouter as consultoriasRouter } from "#src/modules/consultorias/routes/consultorias.routes.js";

const router = Router();

// Módulos exclusivos de la profesional de apoyo
router.use("/profesional-apoyo", reporteRoutes);
router.use("/ficha", fichaRoutes);
router.use("/home-profesional", dashboardRoutes);

// Módulos compartidos con académico — rutas /academico/:usuarioId/...
router.use("/tesis", tesisRouter);
router.use("/publicaciones", publicacionesRouter);
router.use("/libros", libroRouter);
router.use("/cap-libro", capLibroRouter);
router.use("/investigacion", investigacionRouter);
router.use("/patente", patenteRouter);
router.use("/proyectos-intervencion", proyectoRouter);
router.use("/consultorias", consultoriasRouter);

export default router;
