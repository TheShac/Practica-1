import type { Request, Response } from "express";
import { currentUser } from "#src/middlewares/auth.middleware.js";
import { toId } from "#src/utils/params.js";
import * as service from "#src/modules/profesional-apoyo/notificacion/services/notificacion.service.js";

// ── Secretaria ─────────────────────────────────────────────────────────────

export async function enviarNotificacion(req: Request, res: Response) {
  res.status(201).json(await service.enviarNotificacion(currentUser(req).usuario_id, req.body));
}

export async function listarEnviadas(req: Request, res: Response) {
  res.json(await service.listarEnviadas(currentUser(req).usuario_id));
}

export async function eliminarNotificacion(req: Request, res: Response) {
  res.json(await service.eliminarNotificacion(toId(req.params.id), currentUser(req).usuario_id));
}

// ── Académico ──────────────────────────────────────────────────────────────

export async function misNotificaciones(req: Request, res: Response) {
  res.json(await service.misNotificaciones(currentUser(req).usuario_id));
}

export async function marcarNotificacionLeida(req: Request, res: Response) {
  res.json(await service.marcarLeida(toId(req.params.id), currentUser(req).usuario_id, req.body?.es_global));
}

export async function contarNoLeidas(req: Request, res: Response) {
  res.json(await service.contarNoLeidas(currentUser(req).usuario_id));
}
