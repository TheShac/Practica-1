import { and, desc, eq } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { badRequest, notFound } from "#src/utils/app-error.js";
import { assertOwner } from "#src/utils/ownership.js";
import { toText, toYear } from "#src/utils/params.js";
import { NIVELES_PROGRAMA, tesis } from "#src/modules/tesis/schema/tesis.schema.js";
import type { TesisBody } from "#src/modules/tesis/validations/tesis.validation.js";

type Nivel = (typeof NIVELES_PROGRAMA)[number];

// ── Helpers ────────────────────────────────────────────────────────────────

function parseNivel(nivel: string | undefined): Nivel {
  const upper = nivel?.toUpperCase() as Nivel;
  if (!NIVELES_PROGRAMA.includes(upper)) throw badRequest("Nivel inválido");
  return upper;
}

function toValues(body: TesisBody) {
  return {
    titulo_tesis: body.titulo_tesis,
    nombre_programa: toText(body.nombre_programa),
    institucion: toText(body.institucion),
    tesis_dirigida: toText(body.tesis_dirigida) as "Si" | "No" | null,
    ano: toYear(body.ano),
    autor: toText(body.autor),
    link_verificacion: toText(body.link_verificacion),
    rol_guia: body.rol_guia,
  };
}

// Busca la tesis y verifica que pertenezca a usuarioId
async function getOwnedOrFail(tesisId: number, usuarioId: number) {
  const [row] = await db.select().from(tesis).where(eq(tesis.tesis_id, tesisId)).limit(1);
  if (!row) throw notFound("Tesis no encontrada");
  assertOwner(row, usuarioId);
  return row;
}

// ── Servicios (usuarioId = dueño de los registros) ─────────────────────────

export async function list(usuarioId: number, nivel: string | undefined) {
  return db
    .select()
    .from(tesis)
    .where(and(eq(tesis.usuario_id, usuarioId), eq(tesis.nivel_programa, parseNivel(nivel))))
    .orderBy(desc(tesis.ano));
}

export async function create(usuarioId: number, body: TesisBody) {
  const [result] = await db
    .insert(tesis)
    .values({ ...toValues(body), usuario_id: usuarioId, nivel_programa: body.nivel_programa });
  return { message: "Tesis creada correctamente", tesis_id: result.insertId };
}

export async function update(tesisId: number, usuarioId: number, body: TesisBody) {
  await getOwnedOrFail(tesisId, usuarioId);
  await db.update(tesis).set(toValues(body)).where(eq(tesis.tesis_id, tesisId));
  return { message: "Tesis actualizada correctamente" };
}

export async function remove(tesisId: number, usuarioId: number) {
  await getOwnedOrFail(tesisId, usuarioId);
  await db.delete(tesis).where(eq(tesis.tesis_id, tesisId));
  return { message: "Tesis eliminada correctamente" };
}
