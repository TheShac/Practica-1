import { Router } from "express";
import { auth, authorizeRoles } from "#src/middlewares/auth.middleware.js";
import { requireAcademicoParam } from "#src/middlewares/academicoParam.middleware.js";
import { validate } from "#src/middlewares/validate.middleware.js";
import { academico, secretaria } from "#src/modules/patente/controllers/patente.controller.js";
import { createPatenteSchema, updatePatenteSchema } from "#src/modules/patente/validations/patente.validation.js";

// ── Portal académico ── montado en /api/patente ─────────────────────────────
const academicoRouter = Router();
const aca = [auth, authorizeRoles("Academico")];

academicoRouter.get("/", ...aca, academico.list);
academicoRouter.post("/", ...aca, validate(createPatenteSchema), academico.create);
academicoRouter.put("/:id", ...aca, validate(updatePatenteSchema), academico.update);
academicoRouter.delete("/:id", ...aca, academico.remove);

// ── Portal secretaria ── montado en /api/patente ────────────────────────────
const secretariaRouter = Router();
const sec = [auth, authorizeRoles("Secretaria"), requireAcademicoParam];

secretariaRouter.get("/academico/:usuarioId", ...sec, secretaria.list);
secretariaRouter.post("/academico/:usuarioId", ...sec, validate(createPatenteSchema), secretaria.create);
secretariaRouter.put("/academico/:usuarioId/:id", ...sec, validate(updatePatenteSchema), secretaria.update);
secretariaRouter.delete("/academico/:usuarioId/:id", ...sec, secretaria.remove);

export { academicoRouter, secretariaRouter };
