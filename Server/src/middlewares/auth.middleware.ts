import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "#src/config/env.js";
import { sesionActiva } from "#src/modules/users/auth/services/sesion.service.js";

export type Rol = "Admin" | "Secretaria" | "Academico";

export interface AuthUser {
  usuario_id: number;
  rol: Rol;
  sid: number; // id de la fila en `sesion`
}

// Verifica el access token y que su sesión siga abierta (no cerrada ni vencida).
export async function auth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ message: "No token", code: "SIN_TOKEN" });
    return;
  }

  let decoded: AuthUser;
  try {
    decoded = jwt.verify(header.split(" ")[1], env.JWT_SECRET) as AuthUser;
  } catch (err) {
    const expirado = err instanceof jwt.TokenExpiredError;
    res.status(401).json({
      message: expirado ? "Token expirado" : "Token inválido",
      code: expirado ? "TOKEN_EXPIRADO" : "TOKEN_INVALIDO",
    });
    return;
  }

  const user: AuthUser = { usuario_id: Number(decoded.usuario_id), rol: decoded.rol, sid: Number(decoded.sid) };
  if (!user.sid || !(await sesionActiva(user.sid, user.usuario_id))) {
    res.status(401).json({ message: "La sesión ya no es válida", code: "SESION_INVALIDA" });
    return;
  }

  req.user = user;
  next();
}

export function authorizeRoles(...allowed: Rol[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user?.rol || !allowed.includes(req.user.rol)) {
      res.status(403).json({ message: "No autorizado" });
      return;
    }
    next();
  };
}

// Usuario autenticado (para usar en controllers detrás de `auth`).
export function currentUser(req: Request): AuthUser {
  if (!req.user) throw new Error("auth middleware no aplicado");
  return req.user;
}
