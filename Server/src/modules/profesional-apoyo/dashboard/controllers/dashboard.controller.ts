import type { Request, Response } from "express";
import * as service from "#src/modules/profesional-apoyo/dashboard/services/dashboard.service.js";

export async function getActualizaciones(_req: Request, res: Response) {
  res.json(await service.getUltimasActualizaciones());
}
