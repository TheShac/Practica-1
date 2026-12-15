import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, isNull, lt, or, sql } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { env } from "#src/config/env.js";
import { sesion } from "#src/modules/users/auth/schema/sesion.schema.js";

const IDLE_SEGUNDOS = env.SESSION_IDLE_MINUTES * 60;
// Ventana en la que un refresh token recién reemplazado sigue sirviendo
// (dos pestañas renovando a la vez).
const GRACIA_ROTACION_SEGUNDOS = 30;

export const nuevoRefreshToken = () => randomBytes(32).toString("base64url");
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export interface Cliente {
  ip?: string;
  userAgent?: string;
}

export async function crearSesion(usuarioId: number, refreshToken: string, cliente: Cliente) {
  const [result] = await db.insert(sesion).values({
    usuario_id: usuarioId,
    refresh_token_hash: hashToken(refreshToken),
    expires_at: sql`NOW() + INTERVAL ${env.SESSION_MAX_HOURS} HOUR`,
    ip: cliente.ip?.slice(0, 45) ?? null,
    user_agent: cliente.userAgent?.slice(0, 255) ?? null,
  });
  return result.insertId;
}

// Busca la sesión por su refresh token actual (o el anterior, dentro de la gracia).
export async function buscarPorRefresh(refreshToken: string) {
  const hash = hashToken(refreshToken);
  const [row] = await db
    .select({
      sesion_id: sesion.sesion_id,
      usuario_id: sesion.usuario_id,
      revocada: sql<number>`${sesion.revoked_at} IS NOT NULL`,
      vencida: sql<number>`${sesion.expires_at} <= NOW()`,
      segundos_inactivo: sql<number>`TIMESTAMPDIFF(SECOND, ${sesion.last_activity_at}, NOW())`,
      es_token_anterior: sql<number>`${sesion.refresh_token_hash} <> ${hash}`,
    })
    .from(sesion)
    .where(
      or(
        eq(sesion.refresh_token_hash, hash),
        and(
          eq(sesion.prev_refresh_hash, hash),
          gt(sesion.rotated_at, sql`NOW() - INTERVAL ${GRACIA_ROTACION_SEGUNDOS} SECOND`),
        ),
      ),
    )
    .limit(1);
  if (!row) return null;
  return {
    ...row,
    revocada: Boolean(Number(row.revocada)),
    vencida: Boolean(Number(row.vencida)),
    segundos_inactivo: Number(row.segundos_inactivo),
    es_token_anterior: Boolean(Number(row.es_token_anterior)),
  };
}

export async function rotarSesion(
  sesionId: number,
  tokenActual: string,
  nuevoToken: string,
  segundosSinInteraccion: number,
) {
  const idle = Math.max(0, Math.min(Math.floor(segundosSinInteraccion), IDLE_SEGUNDOS));
  await db
    .update(sesion)
    .set({
      prev_refresh_hash: hashToken(tokenActual),
      refresh_token_hash: hashToken(nuevoToken),
      rotated_at: sql`NOW()`,
      last_activity_at: sql`GREATEST(${sesion.last_activity_at}, NOW() - INTERVAL ${idle} SECOND)`,
    })
    .where(eq(sesion.sesion_id, sesionId));
}

export async function revocarSesion(sesionId: number) {
  await db
    .update(sesion)
    .set({ revoked_at: sql`NOW()` })
    .where(and(eq(sesion.sesion_id, sesionId), isNull(sesion.revoked_at)));
}

// Cierra todas las sesiones abiertas del usuario excepto la indicada.
export async function revocarOtrasSesiones(usuarioId: number, sesionActualId: number) {
  const [result] = await db
    .update(sesion)
    .set({ revoked_at: sql`NOW()` })
    .where(
      and(
        eq(sesion.usuario_id, usuarioId),
        isNull(sesion.revoked_at),
        sql`${sesion.sesion_id} <> ${sesionActualId}`,
      ),
    );
  return result.affectedRows;
}

// ¿Sigue viva la sesión del access token? (no revocada y dentro del máximo)
export async function sesionActiva(sesionId: number, usuarioId: number) {
  const [row] = await db
    .select({ sesion_id: sesion.sesion_id })
    .from(sesion)
    .where(
      and(
        eq(sesion.sesion_id, sesionId),
        eq(sesion.usuario_id, usuarioId),
        isNull(sesion.revoked_at),
        gt(sesion.expires_at, sql`NOW()`),
      ),
    )
    .limit(1);
  return Boolean(row);
}

// Limpieza: borra sesiones vencidas o cerradas hace más de un día.
export async function limpiarSesiones() {
  const [result] = await db
    .delete(sesion)
    .where(
      or(
        lt(sesion.expires_at, sql`NOW() - INTERVAL 1 DAY`),
        lt(sesion.revoked_at, sql`NOW() - INTERVAL 1 DAY`),
      ),
    );
  return result.affectedRows;
}

export const IDLE_SEGUNDOS_SESION = IDLE_SEGUNDOS;
