import { Router } from "express";
import authRoutes from "#src/modules/users/auth/routes/auth.routes.js";

const router = Router();

// POST /api/auth/login
router.use("/auth", authRoutes);

export default router;
