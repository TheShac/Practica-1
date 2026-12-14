import { desc, eq } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { notFound } from "#src/utils/app-error.js";
import { assertOwner } from "#src/utils/ownership.js";
import { toText, toYear } from "#src/utils/params.js";
import { publicaciones } from "#src/modules/publicaciones/schema/publicaciones.schema.js";
import { categoria } from "#src/modules/categorias/schema/categorias.schema.js";
import type { PublicacionBody } from "#src/modules/publicaciones/validations/publicaciones.validation.js";

// ── Helpers ────────────────────────────────────────────────────────────────

function toValues(body: PublicacionBody) {
  return {
    categoria_id: Number(body.categoria_id),
    titulo_articulo: String(body.titulo_articulo),
    nombre_revista: toText(body.nombre_revista),
    ISSN: toText(body.ISSN),
    ano: toYear(body.ano),
    autor_principal: toText(body.autor_principal),
    autores: toText(body.autores),
    link_verificacion: toText(body.link_verificacion),
    estado: toText(body.estado),
  };
}

async function getById(id: number) {
  const [row] = await db.select().from(publicaciones).where(eq(publicaciones.publicacion_id, id)).limit(1);
  return row ?? null;
}

// Busca el registro y verifica que pertenezca a usuarioId
async function getOwnedOrFail(id: number, usuarioId: number) {
  const row = await getById(id);
  if (!row) throw notFound("Publicación no encontrada");
  assertOwner(row, usuarioId);
  return row;
}

export async function list(usuarioId: number) {
  return db
    .select({
      publicacion_id: publicaciones.publicacion_id,
      usuario_id: publicaciones.usuario_id,
      categoria_id: publicaciones.categoria_id,
      categoria_nombre: categoria.nombre,
      titulo_articulo: publicaciones.titulo_articulo,
      nombre_revista: publicaciones.nombre_revista,
      ISSN: publicaciones.ISSN,
      ano: publicaciones.ano,
      autor_principal: publicaciones.autor_principal,
      autores: publicaciones.autores,
      link_verificacion: publicaciones.link_verificacion,
      estado: publicaciones.estado,
    })
    .from(publicaciones)
    .innerJoin(categoria, eq(categoria.categoria_id, publicaciones.categoria_id))
    .where(eq(publicaciones.usuario_id, usuarioId))
    .orderBy(desc(publicaciones.publicacion_id));
}

export async function create(usuarioId: number, body: PublicacionBody) {
  const [result] = await db.insert(publicaciones).values({ ...toValues(body), usuario_id: usuarioId });
  return getById(result.insertId);
}

export async function update(id: number, usuarioId: number, body: PublicacionBody) {
  await getOwnedOrFail(id, usuarioId);
  await db.update(publicaciones).set(toValues(body)).where(eq(publicaciones.publicacion_id, id));
  return getById(id);
}

export async function remove(id: number, usuarioId: number) {
  await getOwnedOrFail(id, usuarioId);
  await db.delete(publicaciones).where(eq(publicaciones.publicacion_id, id));
  return { message: "Publicación eliminada" };
}
