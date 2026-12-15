import { Router } from "express";
import { auth, authorizeRoles } from "#src/middlewares/auth.middleware.js";
import * as controller from "#src/modules/users/roles/controllers/roles.controller.js";

const router = Router();
const adm = [auth, authorizeRoles("Admin")];

router.get("/roles", ...adm, controller.getRoles);
router.post("/roles", ...adm, controller.createRol);
router.put("/roles/:id", ...adm, controller.updateRol);
router.delete("/roles/:id", ...adm, controller.deleteRol);

router.get("/roles-academico", ...adm, controller.getRolesAcademico);
router.post("/roles-academico", ...adm, controller.createRolAcademico);
router.put("/roles-academico/:id", ...adm, controller.updateRolAcademico);
router.delete("/roles-academico/:id", ...adm, controller.deleteRolAcademico);

export default router;
