import { Router } from "express";
import { auth } from "#src/middlewares/auth.middleware.js";
import * as controller from "#src/modules/categorias/controllers/categorias.controller.js";

const router = Router();

// GET /api/categorias
router.get("/", auth, controller.listCategorias);

export default router;
