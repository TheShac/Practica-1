import { Router } from "express";
import { auth, authorizeRoles } from "#src/middlewares/auth.middleware.js";
import { validate } from "#src/middlewares/validate.middleware.js";
import * as controller from "#src/modules/users/perfil/controllers/perfil.controller.js";
import { perfilBasicoSchema } from "#src/modules/users/perfil/validations/perfil.validation.js";

// Montado en /api/users
const router = Router();

// Perfil básico del propio usuario (Secretaria / Admin)
const perfilBasico = [auth, authorizeRoles("Secretaria", "Admin")];
router.get("/me/perfil", ...perfilBasico, controller.getMiPerfil);
router.put("/me/perfil", ...perfilBasico, validate(perfilBasicoSchema), controller.updateMiPerfil);

// Perfil académico
router.get(
  "/academicos/:id/perfil",
  auth,
  authorizeRoles("Admin", "Secretaria", "Academico"),
  controller.getAcademicoFullProfile,
);
router.put(
  "/academicos/:id/perfil",
  auth,
  authorizeRoles("Academico", "Admin"),
  controller.updateAcademicoProfile,
);

export default router;
