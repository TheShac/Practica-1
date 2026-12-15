import { Router } from "express";
import { auth, authorizeRoles } from "#src/middlewares/auth.middleware.js";
import * as controller from "#src/modules/users/user/controllers/user.controller.js";

const router = Router();
const adm = [auth, authorizeRoles("Admin")];

router.get("/academicos", auth, authorizeRoles("Secretaria", "Admin"), controller.getAcademicos);

// CRUD de usuarios (solo Admin)
router.get("/", ...adm, controller.getAllUsers);
router.post("/", ...adm, controller.createUser);
router.get("/:id", ...adm, controller.getUser);
router.put("/:id", ...adm, controller.updateUser);
router.put("/:id/password", ...adm, controller.updatePassword);
router.delete("/:id", ...adm, controller.deleteUser);

export default router;
