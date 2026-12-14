import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { forbidden, notFound } from "#src/utils/app-error.js";
import {
  notificacion, notificacionDestinatario, notificacionGlobalLeido,
} from "#src/modules/profesional-apoyo/notificacion/schema/notificacion.schema.js";
import { usuario } from "#src/modules/users/user/schema/user.schema.js";
import type { EnviarNotificacionBody } from "#src/modules/profesional-apoyo/notificacion/validations/notificacion.validation.js";

const remitenteNombre = sql<string>`CONCAT(${usuario.primer_nombre}, ' ', ${usuario.primer_apellido})`;

// ── Secretaria ─────────────────────────────────────────────────────────────

export async function enviarNotificacion(remitenteId: number, body: EnviarNotificacionBody) {
  const esGlobal = Boolean(body.es_global);

  const notificacion_id = await db.transaction(async (tx) => {
    const [result] = await tx.insert(notificacion).values({
      remitente_id: remitenteId,
      asunto: String(body.asunto),
      mensaje: String(body.mensaje),
      es_global: esGlobal ? 1 : 0,
    });
    if (!esGlobal && body.destinatarios.length > 0) {
      await tx.insert(notificacionDestinatario).values(
        body.destinatarios.map((usuario_id) => ({ notificacion_id: result.insertId, usuario_id })),
      );
    }
    return result.insertId;
  });

  return { notificacion_id };
}

export async function listarEnviadas(remitenteId: number) {
  const n = notificacion;
  const nd = notificacionDestinatario;
  return db
    .select({
      notificacion_id: n.notificacion_id,
      asunto: n.asunto,
      mensaje: n.mensaje,
      es_global: n.es_global,
      creado_en: n.creado_en,
      total_destinatarios: sql<number>`CASE
        WHEN ${n.es_global} = 1 THEN (SELECT COUNT(*) FROM usuario WHERE rol_id = 3)
        ELSE COUNT(${nd.usuario_id}) END`,
      total_leidos: sql<number>`CASE
        WHEN ${n.es_global} = 1 THEN (
          SELECT COUNT(*) FROM notificacion_global_leido ngl
          WHERE ngl.notificacion_id = ${n.notificacion_id})
        ELSE SUM(COALESCE(${nd.leido}, 0)) END`,
    })
    .from(n)
    .leftJoin(nd, eq(nd.notificacion_id, n.notificacion_id))
    .where(eq(n.remitente_id, remitenteId))
    .groupBy(n.notificacion_id)
    .orderBy(desc(n.creado_en));
}

// Solo quien la envió puede eliminarla
export async function eliminarNotificacion(notificacionId: number, remitenteId: number) {
  const [row] = await db
    .select({ remitente_id: notificacion.remitente_id })
    .from(notificacion)
    .where(eq(notificacion.notificacion_id, notificacionId))
    .limit(1);
  if (!row) throw notFound("Notificación no encontrada");
  if (row.remitente_id !== remitenteId) throw forbidden("Solo puedes eliminar notificaciones que enviaste");
  await db.delete(notificacion).where(eq(notificacion.notificacion_id, notificacionId));
  return { message: "Notificación eliminada" };
}

// ── Académico ──────────────────────────────────────────────────────────────

export async function misNotificaciones(usuarioId: number) {
  const n = notificacion;
  const ngl = notificacionGlobalLeido;
  const nd = notificacionDestinatario;

  const [globales, especificas] = await Promise.all([
    db
      .select({
        notificacion_id: n.notificacion_id,
        asunto: n.asunto,
        mensaje: n.mensaje,
        creado_en: n.creado_en,
        es_global: sql<number>`1`,
        leido: sql<number>`CASE WHEN ${ngl.id} IS NOT NULL THEN 1 ELSE 0 END`,
        leido_en: ngl.leido_en,
        remitente_nombre: remitenteNombre,
      })
      .from(n)
      .innerJoin(usuario, eq(usuario.usuario_id, n.remitente_id))
      .leftJoin(ngl, and(eq(ngl.notificacion_id, n.notificacion_id), eq(ngl.usuario_id, usuarioId)))
      .where(eq(n.es_global, 1))
      .orderBy(desc(n.creado_en)),
    db
      .select({
        notificacion_id: n.notificacion_id,
        asunto: n.asunto,
        mensaje: n.mensaje,
        creado_en: n.creado_en,
        es_global: sql<number>`0`,
        leido: nd.leido,
        leido_en: nd.leido_en,
        remitente_nombre: remitenteNombre,
      })
      .from(nd)
      .innerJoin(n, eq(n.notificacion_id, nd.notificacion_id))
      .innerJoin(usuario, eq(usuario.usuario_id, n.remitente_id))
      .where(eq(nd.usuario_id, usuarioId))
      .orderBy(desc(n.creado_en)),
  ]);

  return [...globales, ...especificas].sort(
    (a, b) => new Date(b.creado_en ?? 0).getTime() - new Date(a.creado_en ?? 0).getTime(),
  );
}

export async function marcarLeida(notificacionId: number, usuarioId: number, esGlobal: unknown) {
  if (esGlobal) {
    await db
      .insert(notificacionGlobalLeido)
      .ignore()
      .values({ notificacion_id: notificacionId, usuario_id: usuarioId });
  } else {
    await db
      .update(notificacionDestinatario)
      .set({ leido: 1, leido_en: sql`NOW()` })
      .where(
        and(
          eq(notificacionDestinatario.notificacion_id, notificacionId),
          eq(notificacionDestinatario.usuario_id, usuarioId),
        ),
      );
  }
  return { message: "Marcada como leída" };
}

export async function contarNoLeidas(usuarioId: number) {
  const [[{ globales }], [{ especificas }]] = await Promise.all([
    db
      .select({ globales: sql<number>`COUNT(*)` })
      .from(notificacion)
      .where(
        and(
          eq(notificacion.es_global, 1),
          sql`NOT EXISTS (
            SELECT 1 FROM notificacion_global_leido ngl
            WHERE ngl.notificacion_id = ${notificacion.notificacion_id} AND ngl.usuario_id = ${usuarioId})`,
        ),
      ),
    db
      .select({ especificas: sql<number>`COUNT(*)` })
      .from(notificacionDestinatario)
      .where(and(eq(notificacionDestinatario.usuario_id, usuarioId), eq(notificacionDestinatario.leido, 0))),
  ]);
  return { count: Number(globales) + Number(especificas) };
}
