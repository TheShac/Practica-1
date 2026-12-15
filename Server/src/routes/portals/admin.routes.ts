import { Router } from "express";
import rolesRoutes from "#src/modules/users/roles/routes/roles.routes.js";
import perfilRoutes from "#src/modules/users/perfil/routes/perfil.routes.js";
import userRoutes from "#src/modules/users/user/routes/user.routes.js";

const router = Router();

// /api/users → roles, perfiles y CRUD de usuarios
router.use("/users", rolesRoutes);
router.use("/users", perfilRoutes);
router.use("/users", userRoutes);

export default router;
