import { desc, eq } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { notFound } from "#src/utils/app-error.js";
import { assertOwner } from "#src/utils/ownership.js";
import { toText } from "#src/utils/params.js";
import { patente } from "#src/modules/patente/schema/patente.schema.js";
import type { PatenteBody } from "#src/modules/patente/validations/patente.validation.js";

// ── Helpers ────────────────────────────────────────────────────────────────

function toValues(body: PatenteBody) {
  return {
    inventores: toText(body.inventores),
    nombre_patente: body.nombre_patente as string | null,
    num_registro: toText(body.num_registro),
    fecha_solicitud: toText(body.fecha_solicitud),
    fecha_publicacion: toText(body.fecha_publicacion),
    estado: toText(body.estado),
    link_verificacion: toText(body.link_verificacion),
  };
}

// Busca el registro y verifica que pertenezca a usuarioId
async function getOwnedOrFail(id: number, usuarioId: number) {
  const [row] = await db.select().from(patente).where(eq(patente.patente_id, id)).limit(1);
  if (!row) throw notFound("Patente no encontrada");
  assertOwner(row, usuarioId);
  return row;
}

export async function list(usuarioId: number) {
  return db
    .select()
    .from(patente)
    .where(eq(patente.usuario_id, usuarioId))
    .orderBy(desc(patente.fecha_solicitud));
}

export async function create(usuarioId: number, body: PatenteBody) {
  const [result] = await db.insert(patente).values({ ...toValues(body), usuario_id: usuarioId });
  return { patente_id: result.insertId };
}

export async function update(id: number, usuarioId: number, body: PatenteBody) {
  await getOwnedOrFail(id, usuarioId);
  await db.update(patente).set(toValues(body)).where(eq(patente.patente_id, id));
  return { message: "Patente actualizada" };
}

export async function remove(id: number, usuarioId: number) {
  await getOwnedOrFail(id, usuarioId);
  await db.delete(patente).where(eq(patente.patente_id, id));
  return { message: "Patente eliminada" };
}
