import { desc, eq } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { notFound } from "#src/utils/app-error.js";
import { assertOwner } from "#src/utils/ownership.js";
import { toText, toYear } from "#src/utils/params.js";
import { capLibro } from "#src/modules/libros/cap-libro/schema/cap-libro.schema.js";
import type { CapLibroBody } from "#src/modules/libros/cap-libro/validations/cap-libro.validation.js";

// ── Helpers ────────────────────────────────────────────────────────────────

function toValues(body: CapLibroBody) {
  return {
    nombre_capitulo: String(body.nombre_capitulo),
    nombre_libro: toText(body.nombre_libro),
    editorial: toText(body.editorial),
    lugar: toText(body.lugar),
    ano: toYear(body.ano),
    autor_principal: toText(body.autor_principal),
    autores: toText(body.autores),
    link_verificacion: toText(body.link_verificacion),
    estado: toText(body.estado),
  };
}

async function getById(id: number) {
  const [row] = await db.select().from(capLibro).where(eq(capLibro.cap_id, id)).limit(1);
  return row ?? null;
}

// Busca el registro y verifica que pertenezca a usuarioId
async function getOwnedOrFail(id: number, usuarioId: number) {
  const row = await getById(id);
  if (!row) throw notFound("Registro no encontrado");
  assertOwner(row, usuarioId);
  return row;
}

export async function list(usuarioId: number) {
  return db
    .select({
      cap_id: capLibro.cap_id,
      usuario_id: capLibro.usuario_id,
      nombre_capitulo: capLibro.nombre_capitulo,
      nombre_libro: capLibro.nombre_libro,
      editorial: capLibro.editorial,
      lugar: capLibro.lugar,
      ano: capLibro.ano,
      autor_principal: capLibro.autor_principal,
      autores: capLibro.autores,
      link_verificacion: capLibro.link_verificacion,
      estado: capLibro.estado,
    })
    .from(capLibro)
    .where(eq(capLibro.usuario_id, usuarioId))
    .orderBy(desc(capLibro.cap_id));
}

export async function create(usuarioId: number, body: CapLibroBody) {
  const [result] = await db.insert(capLibro).values({ ...toValues(body), usuario_id: usuarioId });
  return getById(result.insertId);
}

export async function update(id: number, usuarioId: number, body: CapLibroBody) {
  await getOwnedOrFail(id, usuarioId);
  await db.update(capLibro).set(toValues(body)).where(eq(capLibro.cap_id, id));
  return getById(id);
}

export async function remove(id: number, usuarioId: number) {
  await getOwnedOrFail(id, usuarioId);
  await db.delete(capLibro).where(eq(capLibro.cap_id, id));
  return { message: "Capítulo de libro eliminado" };
}
