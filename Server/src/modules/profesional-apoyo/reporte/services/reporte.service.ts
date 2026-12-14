import { and, asc, eq, sql, type SQL } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { badRequest } from "#src/utils/app-error.js";
import { rolAcademico, usuario, usuarioPrograma } from "#src/modules/users/user/schema/user.schema.js";
import {
  reporteAcademico, reportePromedios, reporteWosGlobal,
} from "#src/modules/profesional-apoyo/reporte/schema/reporte.schema.js";

export const PROGRAMAS_VALIDOS = [1, 2] as const; // 1 = MAGISTER, 2 = DOCTORADO

export const CAMPOS_REPORTE = [
  "total_wos_scopus_5_anios", "total_scielo_5_anios", "otros_articulos",
  "libros_area", "libros_otro", "cap_area", "cap_otro",
  "edicion_area", "edicion_otro", "proyectos_fondecyt", "otros_proyectos",
] as const;

export const CAMPOS_PROMEDIO = [
  "prom_wos_claustro", "prom_wos_cuerpo",
  "prom_wos_acad_claustro", "prom_wos_acad_cuerpo",
  "prom_libros_claustro", "prom_libros_cuerpo",
  "prom_fondecyt_claustro", "prom_fondecyt_cuerpo",
] as const;

type CampoReporte = (typeof CAMPOS_REPORTE)[number];
type CampoPromedio = (typeof CAMPOS_PROMEDIO)[number];

export function parseProgramaId(value: unknown): number {
  const id = Number.parseInt(String(value));
  if (!PROGRAMAS_VALIDOS.includes(id as 1 | 2)) {
    throw badRequest("programa debe ser 1 (MAGISTER) o 2 (DOCTORADO)");
  }
  return id;
}

// ── Reporte general ────────────────────────────────────────────────────────

const coalesce = (col: (typeof reporteAcademico)[CampoReporte]) => sql<number>`COALESCE(${col}, 0)`;

export async function getReporteGeneral(programaId: number) {
  const rm = reporteAcademico;
  const rwg = reporteWosGlobal;
  const up = usuarioPrograma;
  const ra = rolAcademico;

  const contadores = Object.fromEntries(
    CAMPOS_REPORTE.map((c) => [c, coalesce(rm[c]).as(c)]),
  ) as Record<CampoReporte, SQL.Aliased<number>>;

  return db
    .select({
      usuario_id: usuario.usuario_id,
      primer_nombre: usuario.primer_nombre,
      primer_apellido: usuario.primer_apellido,
      ano_ingreso: usuario.ano_ingreso,
      tipo_academico: ra.tipo_academico,
      ...contadores,
      total_wos_global: sql<number>`COALESCE(${rwg.total_wos}, 0)`.as("total_wos_global"),
    })
    .from(usuario)
    .innerJoin(up, eq(up.usuario_id, usuario.usuario_id))
    .innerJoin(ra, eq(ra.rolaca_id, up.rolaca_id))
    .leftJoin(rm, and(eq(rm.usuario_id, usuario.usuario_id), eq(rm.programa_id, up.programa_id)))
    .leftJoin(rwg, and(eq(rwg.tipo_academico, sql`${ra.tipo_academico}`), eq(rwg.programa_id, up.programa_id)))
    .where(and(eq(usuario.rol_id, 3), eq(up.programa_id, programaId)))
    .orderBy(asc(ra.rolaca_id), asc(usuario.primer_apellido), asc(usuario.primer_nombre));
}

type FilaReporte = { usuario_id: number } & Partial<Record<CampoReporte, number | string | null>>;

export async function updateReporteGeneral(
  programaId: number,
  reporte: unknown,
  wosGlobal?: { Claustro?: number; Colaborador?: number },
) {
  if (!Array.isArray(reporte)) throw badRequest("Formato de datos inválido");

  await db.transaction(async (tx) => {
    for (const item of reporte as FilaReporte[]) {
      const valores = Object.fromEntries(
        CAMPOS_REPORTE.map((c) => [c, Number(item[c] ?? 0)]),
      ) as Record<CampoReporte, number>;

      await tx
        .insert(reporteAcademico)
        .values({ usuario_id: Number(item.usuario_id), programa_id: programaId, ...valores })
        .onDuplicateKeyUpdate({ set: valores });
    }

    if (wosGlobal) {
      for (const tipo of ["Claustro", "Colaborador"] as const) {
        const total_wos = Number(wosGlobal[tipo] ?? 0);
        await tx
          .insert(reporteWosGlobal)
          .values({ programa_id: programaId, tipo_academico: tipo, total_wos })
          .onDuplicateKeyUpdate({ set: { total_wos } });
      }
    }
  });

  return { message: "Reporte actualizado correctamente" };
}

// ── Promedios ──────────────────────────────────────────────────────────────

const PROMEDIOS_VACIOS = Object.fromEntries(CAMPOS_PROMEDIO.map((c) => [c, 0])) as Record<CampoPromedio, number>;

export async function getPromedios(programaId: number) {
  const [row] = await db.select().from(reportePromedios).where(eq(reportePromedios.programa_id, programaId));
  return row ?? PROMEDIOS_VACIOS;
}

export async function updatePromedios(programaId: number, data: Partial<Record<CampoPromedio, unknown>>) {
  const valores = Object.fromEntries(
    CAMPOS_PROMEDIO.map((c) => [c, data[c] === undefined || data[c] === null ? null : String(data[c])]),
  ) as Record<CampoPromedio, string | null>;

  await db
    .insert(reportePromedios)
    .values({ programa_id: programaId, ...valores })
    .onDuplicateKeyUpdate({ set: valores });

  return { message: "Promedios actualizados" };
}
