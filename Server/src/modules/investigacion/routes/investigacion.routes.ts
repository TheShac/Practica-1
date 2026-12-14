import { Router } from "express";
import { auth, authorizeRoles } from "#src/middlewares/auth.middleware.js";
import { requireAcademicoParam } from "#src/middlewares/academicoParam.middleware.js";
import { validate } from "#src/middlewares/validate.middleware.js";
import { academico, secretaria } from "#src/modules/investigacion/controllers/investigacion.controller.js";
import { createInvestigacionSchema, updateInvestigacionSchema } from "#src/modules/investigacion/validations/investigacion.validation.js";

// ── Portal académico ── montado en /api/investigacion ─────────────────────────────
const academicoRouter = Router();
const aca = [auth, authorizeRoles("Academico")];

academicoRouter.get("/", ...aca, academico.list);
academicoRouter.post("/", ...aca, validate(createInvestigacionSchema), academico.create);
academicoRouter.put("/:id", ...aca, validate(updateInvestigacionSchema), academico.update);
academicoRouter.delete("/:id", ...aca, academico.remove);

// ── Portal secretaria ── montado en /api/investigacion ────────────────────────────
const secretariaRouter = Router();
const sec = [auth, authorizeRoles("Secretaria"), requireAcademicoParam];

secretariaRouter.get("/academico/:usuarioId", ...sec, secretaria.list);
secretariaRouter.post("/academico/:usuarioId", ...sec, validate(createInvestigacionSchema), secretaria.create);
secretariaRouter.put("/academico/:usuarioId/:id", ...sec, validate(updateInvestigacionSchema), secretaria.update);
secretariaRouter.delete("/academico/:usuarioId/:id", ...sec, secretaria.remove);

export { academicoRouter, secretariaRouter };
