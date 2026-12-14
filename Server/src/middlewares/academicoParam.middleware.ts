import type { NextFunction, Request, Response } from "express";
import { toId } from "#src/utils/params.js";
import { assertAcademico } from "#src/utils/ownership.js";

// Para rutas de secretaria /academico/:usuarioId/...: el :usuarioId debe ser un Académico.
export async function requireAcademicoParam(req: Request, _res: Response, next: NextFunction) {
  await assertAcademico(toId(req.params.usuarioId, "usuarioId"));
  next();
}
