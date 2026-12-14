import { Router } from "express";
import userRoutes from "#src/modules/users/user/routes/user.routes.js";

const router = Router();

// /api/users → CRUD usuarios, roles, roles académicos (auth + roles en cada ruta)
router.use("/users", userRoutes);

export default router;
