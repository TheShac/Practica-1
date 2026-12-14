import bcrypt from "bcrypt";
import { and, asc, desc, eq, inArray, notInArray, sql } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { env } from "#src/config/env.js";
import { badRequest, forbidden, notFound } from "#src/utils/app-error.js";
import { toText, toYear } from "#src/utils/params.js";
import { assertAcademico } from "#src/utils/ownership.js";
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

export async function getAcademicoFullProfile(usuarioId: number) {
  const [user] = await db
    .select({
      usuario_id: usuario.usuario_id,
      rut: usuario.rut,
      primer_nombre: usuario.primer_nombre,
      segundo_nombre: usuario.segundo_nombre,
      primer_apellido: usuario.primer_apellido,
      segundo_apellido: usuario.segundo_apellido,
      ano_ingreso: usuario.ano_ingreso,
      lineas_investigacion: usuario.lineas_investigacion,
      telefono: usuario.telefono,
      rol_nombre: rol.nombre,
    })
    .from(usuario)
    .innerJoin(rol, eq(rol.rol_id, usuario.rol_id))
    .where(and(eq(usuario.usuario_id, usuarioId), eq(rol.nombre, "Academico")));
  if (!user) return null;

  const [correos, titulaciones, grados, programas] = await Promise.all([
    db.select({ mail: mail.mail }).from(mail).where(eq(mail.usuario_id, usuarioId)),
    db
      .select({
        titulo: titulacion.titulo,
        institucion_titulacion: titulacion.institucion_titulacion,
        pais_titulacion: titulacion.pais_titulacion,
        ano_titulacion: titulacion.ano_titulacion,
      })
      .from(titulacion)
      .where(eq(titulacion.usuario_id, usuarioId))
      .orderBy(desc(titulacion.ano_titulacion)),
    db
      .select({
        nombre_grado: gradoAcademico.nombre_grado,
        institucion_grado: gradoAcademico.institucion_grado,
        pais_grado: gradoAcademico.pais_grado,
        ano_grado: gradoAcademico.ano_grado,
      })
      .from(gradoAcademico)
      .where(eq(gradoAcademico.usuario_id, usuarioId)),
    getProgramasDeUsuario(usuarioId),
  ]);

  return {
    usuario: { ...user, programas },
    correos,
    titulaciones,
    grado_academico: grados[0] ?? null,
  };
}

export async function getAcademicoFullProfileOrFail(usuarioId: number, reqUser: AuthUser) {
  // Un Académico solo puede ver su propio perfil
  if (reqUser.rol === "Academico" && reqUser.usuario_id !== usuarioId) throw forbidden();
  const profile = await getAcademicoFullProfile(usuarioId);
  if (!profile) throw notFound("Perfil no encontrado");
  return profile;
}

interface PerfilBody {
  primer_nombre?: string;
  segundo_nombre?: string | null;
  primer_apellido?: string;
  segundo_apellido?: string | null;
  telefono?: string | null;
  lineas_investigacion?: string | null;
  ano_ingreso?: number | string | null;
  correos?: { mail_id?: number; mail?: string }[];
  grado_academico?: {
    nombre_grado?: string;
    institucion_grado?: string | null;
    pais_grado?: string | null;
    ano_grado?: number | string | null;
  } | null;
  titulaciones?: {
    titulo_id?: number;
    titulo?: string;
    institucion_titulacion?: string | null;
    pais_titulacion?: string | null;
    ano_titulacion?: number | string | null;
  }[];
}

export async function updateAcademicoProfile(usuarioId: number, body: PerfilBody, reqUser: AuthUser) {
  // Un Académico solo puede editar su propio perfil
  if (reqUser.rol === "Academico" && reqUser.usuario_id !== usuarioId) throw forbidden();
  // El perfil editado debe ser de un académico
  await assertAcademico(usuarioId);

  const { correos = [], grado_academico, titulaciones = [] } = body;

  await db.transaction(async (tx) => {
    await tx
      .update(usuario)
      .set({
        primer_nombre: body.primer_nombre,
        segundo_nombre: toText(body.segundo_nombre),
        primer_apellido: body.primer_apellido,
        segundo_apellido: toText(body.segundo_apellido),
        telefono: toText(body.telefono),
        lineas_investigacion: toText(body.lineas_investigacion),
        ano_ingreso: toYear(body.ano_ingreso),
      })
      .where(eq(usuario.usuario_id, usuarioId));

    // ── Correos: borrar los quitados y upsert del resto ────────────────────
    const mailIdsEntrantes = correos.filter((m) => m.mail_id).map((m) => Number(m.mail_id));
    await tx
      .delete(mail)
      .where(
        mailIdsEntrantes.length
          ? and(eq(mail.usuario_id, usuarioId), notInArray(mail.mail_id, mailIdsEntrantes))
          : eq(mail.usuario_id, usuarioId),
      );
    for (const m of correos) {
      const limpio = m.mail?.trim();
      if (!limpio) continue;
      if (m.mail_id) {
        await tx
          .update(mail)
          .set({ mail: limpio })
          .where(and(eq(mail.mail_id, Number(m.mail_id)), eq(mail.usuario_id, usuarioId)));
      } else {
        await tx.insert(mail).values({ mail: limpio, usuario_id: usuarioId });
      }
    }

    // ── Grado académico: uno por usuario (update si existe, si no insert) ──
    if (grado_academico?.nombre_grado) {
      const valores = {
        nombre_grado: grado_academico.nombre_grado,
        institucion_grado: toText(grado_academico.institucion_grado),
        pais_grado: toText(grado_academico.pais_grado),
        ano_grado: toYear(grado_academico.ano_grado),
      };
      const [existente] = await tx
        .select({ grado_id: gradoAcademico.grado_id })
        .from(gradoAcademico)
        .where(eq(gradoAcademico.usuario_id, usuarioId))
        .limit(1);
      if (existente) {
        await tx.update(gradoAcademico).set(valores).where(eq(gradoAcademico.grado_id, existente.grado_id));
      } else {
        await tx.insert(gradoAcademico).values({ ...valores, usuario_id: usuarioId });
      }
    }

    // ── Titulaciones: borrar las quitadas y upsert del resto ───────────────
    const titIdsEntrantes = titulaciones.filter((t) => t.titulo_id).map((t) => Number(t.titulo_id));
    await tx
      .delete(titulacion)
      .where(
        titIdsEntrantes.length
          ? and(eq(titulacion.usuario_id, usuarioId), notInArray(titulacion.titulo_id, titIdsEntrantes))
          : eq(titulacion.usuario_id, usuarioId),
      );
    for (const t of titulaciones) {
      const limpio = t.titulo?.trim();
      if (!limpio) continue;
      const valores = {
        titulo: limpio,
        institucion_titulacion: toText(t.institucion_titulacion),
        pais_titulacion: toText(t.pais_titulacion),
        ano_titulacion: toYear(t.ano_titulacion),
      };
      if (t.titulo_id) {
        await tx
          .update(titulacion)
          .set(valores)
          .where(and(eq(titulacion.titulo_id, Number(t.titulo_id)), eq(titulacion.usuario_id, usuarioId)));
      } else {
        await tx.insert(titulacion).values({ ...valores, usuario_id: usuarioId });
      }
    }
  });

  return getAcademicoFullProfile(usuarioId);
}
