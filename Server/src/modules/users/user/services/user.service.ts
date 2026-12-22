import bcrypt from "bcrypt";
import { asc, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { env } from "#src/config/env.js";
import { badRequest, notFound } from "#src/utils/app-error.js";
import { toText, toYear } from "#src/utils/params.js";
import type { AuthUser } from "#src/middlewares/auth.middleware.js";
import {
  gradoAcademico, mail, programa, rol, rolAcademico, titulacion, usuario, usuarioPrograma,
} from "#src/modules/users/user/schema/user.schema.js";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export interface ProgramaAsignado {
  programa_id: number;
  rolaca_id: number;
}

// Columnas públicas del usuario (nunca se devuelve la contraseña).
const usuarioPublico = {
  usuario_id: usuario.usuario_id,
  rut: usuario.rut,
  primer_nombre: usuario.primer_nombre,
  segundo_nombre: usuario.segundo_nombre,
  primer_apellido: usuario.primer_apellido,
  segundo_apellido: usuario.segundo_apellido,
  telefono: usuario.telefono,
  ano_ingreso: usuario.ano_ingreso,
  lineas_investigacion: usuario.lineas_investigacion,
  rol_id: usuario.rol_id,
  rol_nombre: rol.nombre,
};

// Campos de `usuario` que se pueden editar desde el admin (lista blanca).
const CAMPOS_EDITABLES = [
  "rut", "primer_nombre", "segundo_nombre", "primer_apellido", "segundo_apellido",
  "ano_ingreso", "telefono", "lineas_investigacion", "rol_id",
] as const;

// ── Programas de usuario ───────────────────────────────────────────────────

export interface ProgramaDeUsuario {
  id: number;
  programa_id: number;
  programa: "MAGISTER" | "DOCTORADO";
  rolaca_id: number;
  tipo_academico: string;
}

async function getProgramasDeUsuarios(usuarioIds: number[]): Promise<Map<number, ProgramaDeUsuario[]>> {
  const porUsuario = new Map<number, ProgramaDeUsuario[]>();
  if (usuarioIds.length === 0) return porUsuario;
  const rows = await db
    .select({
      usuario_id: usuarioPrograma.usuario_id,
      id: usuarioPrograma.id,
      programa_id: usuarioPrograma.programa_id,
      programa: programa.nombre,
      rolaca_id: usuarioPrograma.rolaca_id,
      tipo_academico: rolAcademico.tipo_academico,
    })
    .from(usuarioPrograma)
    .innerJoin(programa, eq(programa.programa_id, usuarioPrograma.programa_id))
    .innerJoin(rolAcademico, eq(rolAcademico.rolaca_id, usuarioPrograma.rolaca_id))
    .where(inArray(usuarioPrograma.usuario_id, usuarioIds));

  for (const { usuario_id, ...p } of rows) {
    if (!porUsuario.has(usuario_id)) porUsuario.set(usuario_id, []);
    porUsuario.get(usuario_id)!.push(p);
  }
  return porUsuario;
}

export async function getProgramasDeUsuario(usuarioId: number): Promise<ProgramaDeUsuario[]> {
  const map = await getProgramasDeUsuarios([usuarioId]);
  return map.get(usuarioId) ?? [];
}

async function syncProgramasDeUsuario(tx: Tx, usuarioId: number, programas: ProgramaAsignado[]) {
  // Borrar los actuales y reinsertar
  await tx.delete(usuarioPrograma).where(eq(usuarioPrograma.usuario_id, usuarioId));
  const validos = programas.filter((p) => p.programa_id && p.rolaca_id);
  if (validos.length > 0) {
    await tx.insert(usuarioPrograma).values(
      validos.map((p) => ({
        usuario_id: usuarioId,
        programa_id: Number(p.programa_id),
        rolaca_id: Number(p.rolaca_id),
      })),
    );
  }
}

// ── Usuario ────────────────────────────────────────────────────────────────

async function findUserById(usuarioId: number) {
  const [row] = await db
    .select(usuarioPublico)
    .from(usuario)
    .innerJoin(rol, eq(rol.rol_id, usuario.rol_id))
    .where(eq(usuario.usuario_id, usuarioId));
  if (!row) return null;
  return { ...row, programas: await getProgramasDeUsuario(usuarioId) };
}

export async function getAllUsers() {
  const rows = await db
    .select(usuarioPublico)
    .from(usuario)
    .innerJoin(rol, eq(rol.rol_id, usuario.rol_id))
    .orderBy(desc(usuario.usuario_id));
  const programas = await getProgramasDeUsuarios(rows.map((r) => r.usuario_id));
  return rows.map((r) => ({ ...r, programas: programas.get(r.usuario_id) ?? [] }));
}

export async function getUser(usuarioId: number) {
  const user = await findUserById(usuarioId);
  if (!user) throw notFound("Usuario no encontrado");
  return user;
}

async function getRoleIdByName(nombre: string | undefined) {
  if (!nombre) return null;
  const [row] = await db.select({ rol_id: rol.rol_id }).from(rol).where(eq(rol.nombre, nombre)).limit(1);
  return row?.rol_id ?? null;
}

export async function createUser(body: Record<string, any>) {
  const { rut, primer_nombre, primer_apellido, password, programas = [] } = body;
  if (!rut || !primer_nombre || !primer_apellido || !password) {
    throw badRequest("Faltan campos obligatorios");
  }

  const rolId = Number(body.rol_id) || (await getRoleIdByName(body.rol));
  if (!rolId) throw badRequest("Rol inválido");

  const contrasena = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);

  const usuarioId = await db.transaction(async (tx) => {
    const [result] = await tx.insert(usuario).values({
      rut,
      primer_nombre,
      segundo_nombre: toText(body.segundo_nombre),
      primer_apellido,
      segundo_apellido: toText(body.segundo_apellido),
      contrasena,
      lineas_investigacion: toText(body.lineas_investigacion),
      rol_id: rolId,
    });
    if (programas.length > 0) await syncProgramasDeUsuario(tx, result.insertId, programas);
    return result.insertId;
  });

  return findUserById(usuarioId);
}

export async function updateUser(usuarioId: number, body: Record<string, any>, reqUser: AuthUser) {
  const { programas } = body;

  // Evita que un admin se quite su propio rol y quede sin acceso
  if (reqUser.usuario_id === usuarioId && "rol_id" in body) {
    const [actual] = await db.select({ rol_id: usuario.rol_id }).from(usuario).where(eq(usuario.usuario_id, usuarioId));
    if (actual && Number(body.rol_id) !== actual.rol_id) throw badRequest("No puedes cambiar tu propio rol");
  }

  // Solo se actualizan los campos presentes en el body y permitidos
  const cambios: Record<string, unknown> = {};
  for (const campo of CAMPOS_EDITABLES) {
    if (campo in body) cambios[campo] = campo === "ano_ingreso" ? toYear(body[campo]) : body[campo];
  }

  await db.transaction(async (tx) => {
    if (Object.keys(cambios).length > 0) {
      await tx.update(usuario).set(cambios).where(eq(usuario.usuario_id, usuarioId));
    }
    if (programas !== undefined) await syncProgramasDeUsuario(tx, usuarioId, programas);
  });

  return findUserById(usuarioId);
}

export async function updatePassword(usuarioId: number, password: string | undefined) {
  if (!password) throw badRequest("password es obligatorio");
  const contrasena = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
  await db.update(usuario).set({ contrasena }).where(eq(usuario.usuario_id, usuarioId));
  return { message: "Contraseña actualizada" };
}

export async function deleteUser(usuarioId: number, reqUser: AuthUser) {
  if (reqUser.usuario_id === usuarioId) throw badRequest("No puedes eliminar tu propio usuario");
  await db.delete(usuario).where(eq(usuario.usuario_id, usuarioId));
  return { message: "Usuario eliminado" };
}

// ── Académicos ─────────────────────────────────────────────────────────────

export async function getAcademicos() {
  const u = usuario;
  const rows = await db
    .select({
      usuario_id: u.usuario_id,
      rut: u.rut,
      primer_nombre: u.primer_nombre,
      segundo_nombre: u.segundo_nombre,
      primer_apellido: u.primer_apellido,
      segundo_apellido: u.segundo_apellido,
      ano_ingreso: u.ano_ingreso,
      lineas_investigacion: u.lineas_investigacion,
      correos: sql<string | null>`(SELECT GROUP_CONCAT(m.mail SEPARATOR '||')
        FROM ${mail} m WHERE m.usuario_id = ${u.usuario_id})`,
      nombre_grado: sql<string | null>`(SELECT ga.nombre_grado FROM ${gradoAcademico} ga
        WHERE ga.usuario_id = ${u.usuario_id} LIMIT 1)`,
      institucion_grado: sql<string | null>`(SELECT ga.institucion_grado FROM ${gradoAcademico} ga
        WHERE ga.usuario_id = ${u.usuario_id} LIMIT 1)`,
      ano_grado: sql<number | null>`(SELECT ga.ano_grado FROM ${gradoAcademico} ga
        WHERE ga.usuario_id = ${u.usuario_id} LIMIT 1)`,
      titulaciones: sql<string | null>`(SELECT GROUP_CONCAT(
          CONCAT(t.titulo,'##',t.institucion_titulacion,'##',t.ano_titulacion,'##',t.pais_titulacion)
          SEPARATOR '||')
        FROM ${titulacion} t WHERE t.usuario_id = ${u.usuario_id})`,
    })
    .from(u)
    .innerJoin(rol, eq(rol.rol_id, u.rol_id))
    .where(eq(rol.nombre, "Academico"))
    .orderBy(asc(u.primer_apellido));

  const programas = await getProgramasDeUsuarios(rows.map((r) => r.usuario_id));
  return rows.map((r) => ({ ...r, programas: programas.get(r.usuario_id) ?? [] }));
}
