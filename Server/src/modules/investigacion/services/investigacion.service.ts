import { desc, eq } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { notFound } from "#src/utils/app-error.js";
import { assertOwner } from "#src/utils/ownership.js";
import { toText, toYear } from "#src/utils/params.js";
import { investigacion } from "#src/modules/investigacion/schema/investigacion.schema.js";
import type { InvestigacionBody } from "#src/modules/investigacion/validations/investigacion.validation.js";

// ── Helpers ────────────────────────────────────────────────────────────────

function toValues(body: InvestigacionBody) {
  return {
    titulo: body.titulo as string,
    fuente_financiamiento: toText(body.fuente_financiamiento),
    ano_adjudicacion: toYear(body.ano_adjudicacion),
    periodo_ejecucion: toText(body.periodo_ejecucion),
    rol_proyecto: toText(body.rol_proyecto),
    link_verificacion: toText(body.link_verificacion),
  };
}

// Busca el registro y verifica que pertenezca a usuarioId
async function getOwnedOrFail(id: number, usuarioId: number) {
  const [row] = await db.select().from(investigacion).where(eq(investigacion.investigacion_id, id)).limit(1);
  if (!row) throw notFound("Investigación no encontrada");
  assertOwner(row, usuarioId);
  return row;
}

export async function list(usuarioId: number) {
  return db
    .select()
    .from(investigacion)
    .where(eq(investigacion.usuario_id, usuarioId))
    .orderBy(desc(investigacion.ano_adjudicacion));
}

export async function create(usuarioId: number, body: InvestigacionBody) {
  const [result] = await db.insert(investigacion).values({ ...toValues(body), usuario_id: usuarioId });
  return { investigacion_id: result.insertId };
}

export async function update(id: number, usuarioId: number, body: InvestigacionBody) {
  await getOwnedOrFail(id, usuarioId);
  await db.update(investigacion).set(toValues(body)).where(eq(investigacion.investigacion_id, id));
  return { message: "Investigación actualizada" };
}

export async function remove(id: number, usuarioId: number) {
  await getOwnedOrFail(id, usuarioId);
  await db.delete(investigacion).where(eq(investigacion.investigacion_id, id));
  return { message: "Investigación eliminada" };
}
