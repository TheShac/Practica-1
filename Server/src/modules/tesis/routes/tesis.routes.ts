import { Router } from "express";
import { auth, authorizeRoles } from "#src/middlewares/auth.middleware.js";
import { requireAcademicoParam } from "#src/middlewares/academicoParam.middleware.js";
import { validate } from "#src/middlewares/validate.middleware.js";
import { academico, secretaria } from "#src/modules/tesis/controllers/tesis.controller.js";
import { createTesisSchema } from "#src/modules/tesis/validations/tesis.validation.js";

// ── Portal académico ── montado en /api/tesis ──────────────────────────────
const academicoRouter = Router();
const aca = [auth, authorizeRoles("Academico")];

academicoRouter.get("/:nivel", ...aca, academico.list);
academicoRouter.post("/", ...aca, validate(createTesisSchema), academico.create);
academicoRouter.put("/:id", ...aca, academico.update);
academicoRouter.delete("/:id", ...aca, academico.remove);

// ── Portal secretaria ── montado en /api/tesis ─────────────────────────────
const secretariaRouter = Router();
const sec = [auth, authorizeRoles("Secretaria"), requireAcademicoParam];

secretariaRouter.get("/academico/:usuarioId/:nivel", ...sec, secretaria.list);
secretariaRouter.post("/academico/:usuarioId", ...sec, validate(createTesisSchema), secretaria.create);
secretariaRouter.put("/academico/:usuarioId/:id", ...sec, secretaria.update);
secretariaRouter.delete("/academico/:usuarioId/:id", ...sec, secretaria.remove);

export { academicoRouter, secretariaRouter };
