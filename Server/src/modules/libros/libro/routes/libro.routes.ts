import { Router } from "express";
import { auth, authorizeRoles } from "#src/middlewares/auth.middleware.js";
import { requireAcademicoParam } from "#src/middlewares/academicoParam.middleware.js";
import { validate } from "#src/middlewares/validate.middleware.js";
import { academico, secretaria } from "#src/modules/libros/libro/controllers/libro.controller.js";
import { libroSchema } from "#src/modules/libros/libro/validations/libro.validation.js";

// ── Portal académico ── montado en /api/libros ─────────────────────────────
const academicoRouter = Router();
const aca = [auth, authorizeRoles("Academico")];

academicoRouter.get("/mios", ...aca, academico.list);
academicoRouter.post("/", ...aca, validate(libroSchema), academico.create);
academicoRouter.put("/:id", ...aca, validate(libroSchema), academico.update);
academicoRouter.delete("/:id", ...aca, academico.remove);

// ── Portal secretaria ── montado en /api/libros ────────────────────────────
const secretariaRouter = Router();
const sec = [auth, authorizeRoles("Secretaria"), requireAcademicoParam];

secretariaRouter.get("/academico/:usuarioId", ...sec, secretaria.list);
secretariaRouter.post("/academico/:usuarioId", ...sec, validate(libroSchema), secretaria.create);
secretariaRouter.put("/academico/:usuarioId/:id", ...sec, validate(libroSchema), secretaria.update);
secretariaRouter.delete("/academico/:usuarioId/:id", ...sec, secretaria.remove);

export { academicoRouter, secretariaRouter };
