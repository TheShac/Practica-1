import { asc, eq } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { badRequest, notFound } from "#src/utils/app-error.js";
import { rol, rolAcademico } from "#src/modules/users/user/schema/user.schema.js";

// ── Rol ────────────────────────────────────────────────────────────────────

// Roles que el sistema usa para autorizar: no se renombran ni eliminan.
const ROLES_BASE = ["Admin", "Secretaria", "Academico"];

async function assertRolEditable(rolId: number) {
  const [row] = await db.select({ nombre: rol.nombre }).from(rol).where(eq(rol.rol_id, rolId)).limit(1);
  if (!row) throw notFound("Rol no encontrado");
  if (ROLES_BASE.includes(row.nombre)) throw badRequest("Los roles del sistema no se pueden modificar ni eliminar");
}

export async function getRoles() {
  return db.select({ rol_id: rol.rol_id, nombre: rol.nombre }).from(rol).orderBy(asc(rol.rol_id));
}

export async function createRol(nombre: string | undefined) {
  if (!nombre) throw badRequest("nombre es obligatorio");
  const [result] = await db.insert(rol).values({ nombre });
  return { rol_id: result.insertId, nombre };
}

export async function updateRol(rolId: number, nombre: string | undefined) {
  if (!nombre) throw badRequest("nombre es obligatorio");
  await assertRolEditable(rolId);
  await db.update(rol).set({ nombre }).where(eq(rol.rol_id, rolId));
  return { rol_id: rolId, nombre };
}

export async function deleteRol(rolId: number) {
  await assertRolEditable(rolId);
  await db.delete(rol).where(eq(rol.rol_id, rolId));
  return { message: "Rol eliminado" };
}

// ── Rol Académico ──────────────────────────────────────────────────────────

export async function getRolesAcademico() {
  return db
    .select({ rolaca_id: rolAcademico.rolaca_id, tipo_academico: rolAcademico.tipo_academico })
    .from(rolAcademico)
    .orderBy(asc(rolAcademico.rolaca_id));
}

export async function createRolAcademico(tipo_academico: string | undefined) {
  if (!tipo_academico) throw badRequest("tipo_academico es obligatorio");
  const [result] = await db.insert(rolAcademico).values({ tipo_academico });
  return { rolaca_id: result.insertId, tipo_academico };
}

export async function updateRolAcademico(rolacaId: number, tipo_academico: string | undefined) {
  if (!tipo_academico) throw badRequest("tipo_academico es obligatorio");
  await db.update(rolAcademico).set({ tipo_academico }).where(eq(rolAcademico.rolaca_id, rolacaId));
  return { rolaca_id: rolacaId, tipo_academico };
}

export async function deleteRolAcademico(rolacaId: number) {
  await db.delete(rolAcademico).where(eq(rolAcademico.rolaca_id, rolacaId));
  return { message: "Rol académico eliminado" };
}
