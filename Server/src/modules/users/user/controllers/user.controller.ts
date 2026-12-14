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

// ── Rol ────────────────────────────────────────────────────────────────────

export async function getRoles(_req: Request, res: Response) {
  res.json(await service.getRoles());
}

export async function createRol(req: Request, res: Response) {
  res.status(201).json(await service.createRol(req.body?.nombre));
}

export async function updateRol(req: Request, res: Response) {
  res.json(await service.updateRol(toId(req.params.id), req.body?.nombre));
}

export async function deleteRol(req: Request, res: Response) {
  res.json(await service.deleteRol(toId(req.params.id)));
}

// ── Rol Académico ──────────────────────────────────────────────────────────

export async function getRolesAcademico(_req: Request, res: Response) {
  res.json(await service.getRolesAcademico());
}

export async function createRolAcademico(req: Request, res: Response) {
  res.status(201).json(await service.createRolAcademico(req.body?.tipo_academico));
}

export async function updateRolAcademico(req: Request, res: Response) {
  res.json(await service.updateRolAcademico(toId(req.params.id), req.body?.tipo_academico));
}

export async function deleteRolAcademico(req: Request, res: Response) {
  res.json(await service.deleteRolAcademico(toId(req.params.id)));
}

// ── Académicos ─────────────────────────────────────────────────────────────

export async function getAcademicos(_req: Request, res: Response) {
  res.json(await service.getAcademicos());
}

export async function getAcademicoFullProfile(req: Request, res: Response) {
  res.json(await service.getAcademicoFullProfileOrFail(toId(req.params.id), currentUser(req)));
}

export async function updateAcademicoProfile(req: Request, res: Response) {
  res.json(await service.updateAcademicoProfile(toId(req.params.id), req.body ?? {}, currentUser(req)));
}
