import { Router } from "express";
import { auth, authorizeRoles } from "#src/middlewares/auth.middleware.js";
import { requireAcademicoParam } from "#src/middlewares/academicoParam.middleware.js";
import { validate } from "#src/middlewares/validate.middleware.js";
import { academico, secretaria } from "#src/modules/consultorias/controllers/consultorias.controller.js";
import { createConsultoriaSchema, updateConsultoriaSchema } from "#src/modules/consultorias/validations/consultorias.validation.js";

// ── Portal académico ── montado en /api/consultorias ─────────────────────────────
const academicoRouter = Router();
const aca = [auth, authorizeRoles("Academico")];

academicoRouter.get("/", ...aca, academico.list);
academicoRouter.post("/", ...aca, validate(createConsultoriaSchema), academico.create);
academicoRouter.put("/:id", ...aca, validate(updateConsultoriaSchema), academico.update);
academicoRouter.delete("/:id", ...aca, academico.remove);

// ── Portal secretaria ── montado en /api/consultorias ────────────────────────────
const secretariaRouter = Router();
const sec = [auth, authorizeRoles("Secretaria"), requireAcademicoParam];

secretariaRouter.get("/academico/:usuarioId", ...sec, secretaria.list);
secretariaRouter.post("/academico/:usuarioId", ...sec, validate(createConsultoriaSchema), secretaria.create);
secretariaRouter.put("/academico/:usuarioId/:id", ...sec, validate(updateConsultoriaSchema), secretaria.update);
secretariaRouter.delete("/academico/:usuarioId/:id", ...sec, secretaria.remove);

export { academicoRouter, secretariaRouter };
