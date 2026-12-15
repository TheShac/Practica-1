import type { CookieOptions, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "#src/config/env.js";
import { currentUser } from "#src/middlewares/auth.middleware.js";
import * as service from "#src/modules/users/auth/services/auth.service.js";

const COOKIE = "refresh_token";

const produccion = env.NODE_ENV === "production";
const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: produccion,
  sameSite: produccion ? "none" : "lax",
  path: "/api/auth",
  maxAge: env.SESSION_MAX_HOURS * 60 * 60 * 1000,
};

const cliente = (req: Request) => ({ ip: req.ip, userAgent: req.get("user-agent") });

export async function login(req: Request, res: Response) {
  const { refreshToken, body } = await service.login(req.body, cliente(req));
  res.cookie(COOKIE, refreshToken, cookieOptions);
  res.json(body);
}

export async function refresh(req: Request, res: Response) {
  const idle = Number(req.body?.idleSeconds ?? 0);
  try {
    const { refreshToken, body } = await service.refresh(req.cookies?.[COOKIE], Number.isFinite(idle) ? idle : 0);
    if (refreshToken) res.cookie(COOKIE, refreshToken, cookieOptions);
    res.json(body);
  } catch (err) {
    res.clearCookie(COOKIE, { ...cookieOptions, maxAge: undefined });
    throw err;
  }
}

export async function logout(req: Request, res: Response) {
  // El access token puede venir vencido: solo se lee su sid para cerrar esa sesión
  let sid: number | undefined;
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) {
    const decoded = jwt.decode(header.split(" ")[1]) as { sid?: number } | null;
    sid = decoded?.sid ? Number(decoded.sid) : undefined;
  }
  const result = await service.logout(req.cookies?.[COOKIE], sid);
  res.clearCookie(COOKIE, { ...cookieOptions, maxAge: undefined });
  res.json(result);
}

export async function cambiarClave(req: Request, res: Response) {
  res.json(await service.cambiarClave(currentUser(req), req.body));
}
