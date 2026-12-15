import type { Request, Response } from "express";
import { currentUser } from "#src/middlewares/auth.middleware.js";
import { toId } from "#src/utils/params.js";
import * as service from "#src/modules/users/user/services/user.service.js";

// ── Usuario ────────────────────────────────────────────────────────────────

export async function getAllUsers(_req: Request, res: Response) {
  res.json(await service.getAllUsers());
}

export async function getUser(req: Request, res: Response) {
  res.json(await service.getUser(toId(req.params.id)));
}

export async function createUser(req: Request, res: Response) {
  res.status(201).json(await service.createUser(req.body ?? {}));
}

export async function updateUser(req: Request, res: Response) {
  res.json(await service.updateUser(toId(req.params.id), req.body ?? {}, currentUser(req)));
}

export async function updatePassword(req: Request, res: Response) {
  res.json(await service.updatePassword(toId(req.params.id), req.body?.password));
}

export async function deleteUser(req: Request, res: Response) {
  res.json(await service.deleteUser(toId(req.params.id), currentUser(req)));
}

// ── Académicos ─────────────────────────────────────────────────────────────

export async function getAcademicos(_req: Request, res: Response) {
  res.json(await service.getAcademicos());
}
