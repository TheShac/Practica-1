import { Router } from "express";
import { auth, authorizeRoles } from "#src/middlewares/auth.middleware.js";
import { requireAcademicoParam } from "#src/middlewares/academicoParam.middleware.js";
import { validate } from "#src/middlewares/validate.middleware.js";
import { academico, secretaria } from "#src/modules/libros/cap-libro/controllers/cap-libro.controller.js";
import { capLibroSchema } from "#src/modules/libros/cap-libro/validations/cap-libro.validation.js";

// ── Portal académico ── montado en /api/cap-libro ─────────────────────────────
const academicoRouter = Router();
const aca = [auth, authorizeRoles("Academico")];

academicoRouter.get("/mios", ...aca, academico.list);
academicoRouter.post("/", ...aca, validate(capLibroSchema), academico.create);
academicoRouter.put("/:id", ...aca, validate(capLibroSchema), academico.update);
academicoRouter.delete("/:id", ...aca, academico.remove);

// ── Portal secretaria ── montado en /api/cap-libro ────────────────────────────
const secretariaRouter = Router();
const sec = [auth, authorizeRoles("Secretaria"), requireAcademicoParam];

secretariaRouter.get("/academico/:usuarioId", ...sec, secretaria.list);
secretariaRouter.post("/academico/:usuarioId", ...sec, validate(capLibroSchema), secretaria.create);
secretariaRouter.put("/academico/:usuarioId/:id", ...sec, validate(capLibroSchema), secretaria.update);
secretariaRouter.delete("/academico/:usuarioId/:id", ...sec, secretaria.remove);

export { academicoRouter, secretariaRouter };
