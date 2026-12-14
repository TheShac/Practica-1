import { Router } from "express";
import { auth, authorizeRoles } from "#src/middlewares/auth.middleware.js";
import { requireAcademicoParam } from "#src/middlewares/academicoParam.middleware.js";
import { validate } from "#src/middlewares/validate.middleware.js";
import { academico, secretaria } from "#src/modules/publicaciones/controllers/publicaciones.controller.js";
import { publicacionSchema } from "#src/modules/publicaciones/validations/publicaciones.validation.js";

// ── Portal académico ── montado en /api/publicaciones ─────────────────────────────
const academicoRouter = Router();
const aca = [auth, authorizeRoles("Academico")];

academicoRouter.get("/mias", ...aca, academico.list);
academicoRouter.post("/", ...aca, validate(publicacionSchema), academico.create);
academicoRouter.put("/:id", ...aca, validate(publicacionSchema), academico.update);
academicoRouter.delete("/:id", ...aca, academico.remove);

// ── Portal secretaria ── montado en /api/publicaciones ────────────────────────────
const secretariaRouter = Router();
const sec = [auth, authorizeRoles("Secretaria"), requireAcademicoParam];

secretariaRouter.get("/academico/:usuarioId", ...sec, secretaria.list);
secretariaRouter.post("/academico/:usuarioId", ...sec, validate(publicacionSchema), secretaria.create);
secretariaRouter.put("/academico/:usuarioId/:id", ...sec, validate(publicacionSchema), secretaria.update);
secretariaRouter.delete("/academico/:usuarioId/:id", ...sec, secretaria.remove);

export { academicoRouter, secretariaRouter };
