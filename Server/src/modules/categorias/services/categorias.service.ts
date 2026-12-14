import { asc } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { categoria } from "#src/modules/categorias/schema/categorias.schema.js";

export async function listCategorias() {
  return db
    .select({ categoria_id: categoria.categoria_id, nombre: categoria.nombre })
    .from(categoria)
    .orderBy(asc(categoria.categoria_id));
}
