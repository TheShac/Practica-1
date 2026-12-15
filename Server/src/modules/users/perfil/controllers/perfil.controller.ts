import type { Request, Response } from "express";
import { currentUser } from "#src/middlewares/auth.middleware.js";
import { toId } from "#src/utils/params.js";
import * as service from "#src/modules/users/perfil/services/perfil.service.js";

// ── Perfil académico ───────────────────────────────────────────────────────

export async function getAcademicoFullProfile(req: Request, res: Response) {
  res.json(await service.getAcademicoFullProfileOrFail(toId(req.params.id), currentUser(req)));
}

export async function updateAcademicoProfile(req: Request, res: Response) {
  res.json(await service.updateAcademicoProfile(toId(req.params.id), req.body ?? {}, currentUser(req)));
}

// ── Perfil básico propio (Secretaria / Admin) ──────────────────────────────

export async function getMiPerfil(req: Request, res: Response) {
  res.json(await service.getMiPerfil(currentUser(req).usuario_id));
}

export async function updateMiPerfil(req: Request, res: Response) {
  res.json(await service.updateMiPerfil(currentUser(req).usuario_id, req.body));
}
