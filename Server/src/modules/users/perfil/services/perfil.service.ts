import { and, desc, eq, notInArray } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { forbidden, notFound } from "#src/utils/app-error.js";
import { toText, toYear } from "#src/utils/params.js";
import { assertAcademico } from "#src/utils/ownership.js";
import type { AuthUser } from "#src/middlewares/auth.middleware.js";
import type { PerfilBasicoBody } from "#src/modules/users/perfil/validations/perfil.validation.js";
import { getProgramasDeUsuario } from "#src/modules/users/user/services/user.service.js";
import {
  gradoAcademico, mail, rol, titulacion, usuario,
} from "#src/modules/users/user/schema/user.schema.js";

// ── Perfil académico ───────────────────────────────────────────────────────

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

// ── Perfil básico del propio usuario (Secretaria / Admin) ──────────────────

export async function getMiPerfil(usuarioId: number) {
  const [user] = await db
    .select({
      usuario_id: usuario.usuario_id,
      rut: usuario.rut,
      primer_nombre: usuario.primer_nombre,
      segundo_nombre: usuario.segundo_nombre,
      primer_apellido: usuario.primer_apellido,
      segundo_apellido: usuario.segundo_apellido,
      telefono: usuario.telefono,
      rol_nombre: rol.nombre,
    })
    .from(usuario)
    .innerJoin(rol, eq(rol.rol_id, usuario.rol_id))
    .where(eq(usuario.usuario_id, usuarioId));
  if (!user) throw notFound("Usuario no encontrado");

  const correos = await db
    .select({ mail_id: mail.mail_id, mail: mail.mail })
    .from(mail)
    .where(eq(mail.usuario_id, usuarioId));

  return { usuario: user, correos };
}

export async function updateMiPerfil(usuarioId: number, body: PerfilBasicoBody) {
  const correos = [...new Set(body.correos.map((c) => c.mail.trim()).filter(Boolean))];

  await db.transaction(async (tx) => {
    await tx
      .update(usuario)
      .set({
        primer_nombre: String(body.primer_nombre).trim(),
        segundo_nombre: toText(body.segundo_nombre),
        primer_apellido: String(body.primer_apellido).trim(),
        segundo_apellido: toText(body.segundo_apellido),
        telefono: toText(body.telefono),
      })
      .where(eq(usuario.usuario_id, usuarioId));

    // Correos: se reemplaza la lista completa
    await tx.delete(mail).where(eq(mail.usuario_id, usuarioId));
    if (correos.length > 0) {
      await tx.insert(mail).values(correos.map((m) => ({ mail: m, usuario_id: usuarioId })));
    }
  });

  return getMiPerfil(usuarioId);
}
