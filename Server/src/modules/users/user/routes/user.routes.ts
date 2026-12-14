import { Router } from "express";
import { auth, authorizeRoles } from "#src/middlewares/auth.middleware.js";
import * as controller from "#src/modules/users/user/controllers/user.controller.js";

// Montado en /api/users
const router = Router();
const adm = [auth, authorizeRoles("Admin")];

// ── Rutas fijas (antes de /:id para evitar conflictos) ────────────────────

router.get("/roles", ...adm, controller.getRoles);
router.post("/roles", ...adm, controller.createRol);
router.put("/roles/:id", ...adm, controller.updateRol);
router.delete("/roles/:id", ...adm, controller.deleteRol);

router.get("/roles-academico", ...adm, controller.getRolesAcademico);
router.post("/roles-academico", ...adm, controller.createRolAcademico);
router.put("/roles-academico/:id", ...adm, controller.updateRolAcademico);
router.delete("/roles-academico/:id", ...adm, controller.deleteRolAcademico);

router.get("/academicos", auth, authorizeRoles("Secretaria", "Admin"), controller.getAcademicos);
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

// ── Rutas con parámetro dinámico al final ─────────────────────────────────

router.get("/", ...adm, controller.getAllUsers);
router.post("/", ...adm, controller.createUser);
router.get("/:id", ...adm, controller.getUser);
router.put("/:id", ...adm, controller.updateUser);
router.put("/:id/password", ...adm, controller.updatePassword);
router.delete("/:id", ...adm, controller.deleteUser);

export default router;
