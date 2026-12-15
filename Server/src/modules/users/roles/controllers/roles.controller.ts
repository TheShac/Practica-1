import type { Request, Response } from "express";
import { toId } from "#src/utils/params.js";
import * as service from "#src/modules/users/roles/services/roles.service.js";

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
