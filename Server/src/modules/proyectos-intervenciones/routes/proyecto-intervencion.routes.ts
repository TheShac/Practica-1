import { Router } from "express";
import { auth, authorizeRoles } from "#src/middlewares/auth.middleware.js";
import { requireAcademicoParam } from "#src/middlewares/academicoParam.middleware.js";
import { validate } from "#src/middlewares/validate.middleware.js";
import { academico, secretaria } from "#src/modules/proyectos-intervenciones/controllers/proyecto-intervencion.controller.js";
import { proyectoSchema } from "#src/modules/proyectos-intervenciones/validations/proyecto-intervencion.validation.js";

// ── Portal académico ── montado en /api/proyectos-intervencion ─────────────────────────────
const academicoRouter = Router();
const aca = [auth, authorizeRoles("Academico")];

academicoRouter.get("/mis-proyectos", ...aca, academico.list);
academicoRouter.post("/mis-proyectos", ...aca, validate(proyectoSchema), academico.create);
academicoRouter.put("/mis-proyectos/:id", ...aca, validate(proyectoSchema), academico.update);
academicoRouter.delete("/mis-proyectos/:id", ...aca, academico.remove);

// ── Portal secretaria ── montado en /api/proyectos-intervencion ────────────────────────────
const secretariaRouter = Router();
const sec = [auth, authorizeRoles("Secretaria"), requireAcademicoParam];

secretariaRouter.get("/academicos/:usuarioId/proyectos", ...sec, secretaria.list);
secretariaRouter.post("/academicos/:usuarioId/proyectos", ...sec, validate(proyectoSchema), secretaria.create);
secretariaRouter.put("/academicos/:usuarioId/proyectos/:id", ...sec, validate(proyectoSchema), secretaria.update);
secretariaRouter.delete("/academicos/:usuarioId/proyectos/:id", ...sec, secretaria.remove);

export { academicoRouter, secretariaRouter };
