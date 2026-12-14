import { desc, eq } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { notFound } from "#src/utils/app-error.js";
import { assertOwner } from "#src/utils/ownership.js";
import { toText, toYear } from "#src/utils/params.js";
import { consultorias } from "#src/modules/consultorias/schema/consultorias.schema.js";
import type { ConsultoriaBody } from "#src/modules/consultorias/validations/consultorias.validation.js";

// ── Helpers ────────────────────────────────────────────────────────────────

function toValues(body: ConsultoriaBody) {
  return {
    titulo: body.titulo as string,
    institucion_contratante: toText(body.institucion_contratante),
    ano_adjudicacion: toYear(body.ano_adjudicacion),
    periodo_ejecucion: toText(body.periodo_ejecucion),
    objetivo: toText(body.objetivo),
    link_verificacion: toText(body.link_verificacion),
  };
}

async function getById(id: number) {
  const [row] = await db.select().from(consultorias).where(eq(consultorias.consultoria_id, id)).limit(1);
  return row ?? null;
}

// Busca el registro y verifica que pertenezca a usuarioId
async function getOwnedOrFail(id: number, usuarioId: number) {
  const row = await getById(id);
  if (!row) throw notFound("Consultoría no encontrada");
  assertOwner(row, usuarioId);
  return row;
}

export async function list(usuarioId: number) {
  return db
    .select()
    .from(consultorias)
    .where(eq(consultorias.usuario_id, usuarioId))
    .orderBy(desc(consultorias.ano_adjudicacion));
}

export async function create(usuarioId: number, body: ConsultoriaBody) {
  const [result] = await db.insert(consultorias).values({ ...toValues(body), usuario_id: usuarioId });
  return getById(result.insertId);
}

export async function update(id: number, usuarioId: number, body: ConsultoriaBody) {
  await getOwnedOrFail(id, usuarioId);
  await db.update(consultorias).set(toValues(body)).where(eq(consultorias.consultoria_id, id));
  return getById(id);
}

export async function remove(id: number, usuarioId: number) {
  await getOwnedOrFail(id, usuarioId);
  await db.delete(consultorias).where(eq(consultorias.consultoria_id, id));
  return { message: "Consultoría eliminada" };
}
