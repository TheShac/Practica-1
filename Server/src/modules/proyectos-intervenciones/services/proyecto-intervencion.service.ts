import { desc, eq } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { notFound } from "#src/utils/app-error.js";
import { assertOwner } from "#src/utils/ownership.js";
import { toText, toYear } from "#src/utils/params.js";
import { proyectosIntervencion } from "#src/modules/proyectos-intervenciones/schema/proyecto-intervencion.schema.js";
import type { ProyectoBody } from "#src/modules/proyectos-intervenciones/validations/proyecto-intervencion.validation.js";

// ── Helpers ────────────────────────────────────────────────────────────────

function toValues(body: ProyectoBody) {
  return {
    titulo: String(body.titulo),
    fuente_financiamiento: toText(body.fuente_financiamiento),
    ano_adjudicacion: toYear(body.ano_adjudicacion),
    periodo_ejecucion: toText(body.periodo_ejecucion),
    rol_proyecto: toText(body.rol_proyecto),
    link_verificacion: toText(body.link_verificacion),
  };
}

async function getById(id: number) {
  const [row] = await db
    .select()
    .from(proyectosIntervencion)
    .where(eq(proyectosIntervencion.proyecto_id, id))
    .limit(1);
  return row ?? null;
}

// Busca el registro y verifica que pertenezca a usuarioId
async function getOwnedOrFail(id: number, usuarioId: number) {
  const row = await getById(id);
  if (!row) throw notFound("Proyecto no encontrado");
  assertOwner(row, usuarioId);
  return row;
}

export async function list(usuarioId: number) {
  return db
    .select()
    .from(proyectosIntervencion)
    .where(eq(proyectosIntervencion.usuario_id, usuarioId))
    .orderBy(desc(proyectosIntervencion.ano_adjudicacion));
}

export async function create(usuarioId: number, body: ProyectoBody) {
  const [result] = await db.insert(proyectosIntervencion).values({ ...toValues(body), usuario_id: usuarioId });
  return getById(result.insertId);
}

export async function update(id: number, usuarioId: number, body: ProyectoBody) {
  await getOwnedOrFail(id, usuarioId);
  await db.update(proyectosIntervencion).set(toValues(body)).where(eq(proyectosIntervencion.proyecto_id, id));
  return getById(id);
}

export async function remove(id: number, usuarioId: number) {
  await getOwnedOrFail(id, usuarioId);
  await db.delete(proyectosIntervencion).where(eq(proyectosIntervencion.proyecto_id, id));
  return { message: "Proyecto eliminado" };
}
