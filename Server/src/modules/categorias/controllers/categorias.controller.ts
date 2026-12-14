import type { Request, Response } from "express";
import * as service from "#src/modules/categorias/services/categorias.service.js";

export async function listCategorias(_req: Request, res: Response) {
  res.json(await service.listCategorias());
}
