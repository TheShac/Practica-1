import { and, eq } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { forbidden, notFound } from "#src/utils/app-error.js";
import { rol, usuario } from "#src/modules/users/user/schema/user.schema.js";

// El registro debe pertenecer al usuario indicado (dueño o académico sobre el que opera la secretaria).
export function assertOwner(row: { usuario_id: number }, usuarioId: number) {
  if (row.usuario_id !== usuarioId) throw forbidden("No tienes permiso sobre este registro");
}

// Verifica que el usuario exista y tenga rol Académico.
export async function assertAcademico(usuarioId: number) {
  const [row] = await db
    .select({ usuario_id: usuario.usuario_id })
    .from(usuario)
    .innerJoin(rol, eq(rol.rol_id, usuario.rol_id))
    .where(and(eq(usuario.usuario_id, usuarioId), eq(rol.nombre, "Academico")))
    .limit(1);
  if (!row) throw notFound("Académico no encontrado");
}
