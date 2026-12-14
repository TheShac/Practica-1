import { Router } from "express";

import { academicoRouter as tesisRouter } from "#src/modules/tesis/routes/tesis.routes.js";
import { academicoRouter as publicacionesRouter } from "#src/modules/publicaciones/routes/publicaciones.routes.js";
import { academicoRouter as libroRouter } from "#src/modules/libros/libro/routes/libro.routes.js";
import { academicoRouter as capLibroRouter } from "#src/modules/libros/cap-libro/routes/cap-libro.routes.js";
import { academicoRouter as investigacionRouter } from "#src/modules/investigacion/routes/investigacion.routes.js";
import { academicoRouter as patenteRouter } from "#src/modules/patente/routes/patente.routes.js";
import { academicoRouter as proyectoRouter } from "#src/modules/proyectos-intervenciones/routes/proyecto-intervencion.routes.js";
import { academicoRouter as consultoriasRouter } from "#src/modules/consultorias/routes/consultorias.routes.js";

const router = Router();

router.use("/tesis", tesisRouter);
router.use("/publicaciones", publicacionesRouter);
router.use("/libros", libroRouter);
router.use("/cap-libro", capLibroRouter);
router.use("/investigacion", investigacionRouter);
router.use("/patente", patenteRouter);
router.use("/proyectos-intervencion", proyectoRouter);
router.use("/consultorias", consultoriasRouter);

export default router;
