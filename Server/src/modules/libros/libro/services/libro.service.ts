import { desc, eq } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { notFound } from "#src/utils/app-error.js";
import { assertOwner } from "#src/utils/ownership.js";
import { toText, toYear } from "#src/utils/params.js";
import { libro } from "#src/modules/libros/libro/schema/libro.schema.js";
import type { LibroBody } from "#src/modules/libros/libro/validations/libro.validation.js";

// ── Helpers ────────────────────────────────────────────────────────────────

function toValues(body: LibroBody) {
  return {
    nombre_libro: String(body.nombre_libro),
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
  const [row] = await db.select().from(libro).where(eq(libro.libro_id, id)).limit(1);
  return row ?? null;
}

// Busca el registro y verifica que pertenezca a usuarioId
async function getOwnedOrFail(id: number, usuarioId: number) {
  const row = await getById(id);
  if (!row) throw notFound("Libro no encontrado");
  assertOwner(row, usuarioId);
  return row;
}

export async function list(usuarioId: number) {
  return db
    .select({
      libro_id: libro.libro_id,
      usuario_id: libro.usuario_id,
      nombre_libro: libro.nombre_libro,
      editorial: libro.editorial,
      lugar: libro.lugar,
      ano: libro.ano,
      autor_principal: libro.autor_principal,
      autores: libro.autores,
      link_verificacion: libro.link_verificacion,
      estado: libro.estado,
    })
    .from(libro)
    .where(eq(libro.usuario_id, usuarioId))
    .orderBy(desc(libro.libro_id));
}

export async function create(usuarioId: number, body: LibroBody) {
  const [result] = await db.insert(libro).values({ ...toValues(body), usuario_id: usuarioId });
  return getById(result.insertId);
}

export async function update(id: number, usuarioId: number, body: LibroBody) {
  await getOwnedOrFail(id, usuarioId);
  await db.update(libro).set(toValues(body)).where(eq(libro.libro_id, id));
  return getById(id);
}

export async function remove(id: number, usuarioId: number) {
  await getOwnedOrFail(id, usuarioId);
  await db.delete(libro).where(eq(libro.libro_id, id));
  return { message: "Libro eliminado" };
}
