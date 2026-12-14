import { and, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { publicaciones } from "#src/modules/publicaciones/schema/publicaciones.schema.js";
import { categoria } from "#src/modules/categorias/schema/categorias.schema.js";
import { libro } from "#src/modules/libros/libro/schema/libro.schema.js";
import { capLibro } from "#src/modules/libros/cap-libro/schema/cap-libro.schema.js";
import { tesis } from "#src/modules/tesis/schema/tesis.schema.js";
import { investigacion } from "#src/modules/investigacion/schema/investigacion.schema.js";
import { patente } from "#src/modules/patente/schema/patente.schema.js";
import { proyectosIntervencion } from "#src/modules/proyectos-intervenciones/schema/proyecto-intervencion.schema.js";
import { consultorias } from "#src/modules/consultorias/schema/consultorias.schema.js";

// ── Consultas por sección (últimos N años) ─────────────────────────────────

// SELECT p.*, c.nombre AS categoria
const publicacionesDesde = (usuarioId: number, limite: number) =>
  db
    .select({
      publicacion_id: publicaciones.publicacion_id,
      usuario_id: publicaciones.usuario_id,
      categoria_id: publicaciones.categoria_id,
      titulo_articulo: publicaciones.titulo_articulo,
      nombre_revista: publicaciones.nombre_revista,
      ISSN: publicaciones.ISSN,
      ano: publicaciones.ano,
      autor_principal: publicaciones.autor_principal,
      autores: publicaciones.autores,
      link_verificacion: publicaciones.link_verificacion,
      google_drive_id: publicaciones.google_drive_id,
      estado: publicaciones.estado,
      created_at: publicaciones.created_at,
      updated_at: publicaciones.updated_at,
      categoria: categoria.nombre,
    })
    .from(publicaciones)
    .leftJoin(categoria, eq(publicaciones.categoria_id, categoria.categoria_id))
    .where(and(eq(publicaciones.usuario_id, usuarioId), gte(publicaciones.ano, limite)))
    .orderBy(desc(publicaciones.ano));

const librosDesde = (usuarioId: number, limite: number) =>
  db.select().from(libro)
    .where(and(eq(libro.usuario_id, usuarioId), gte(libro.ano, limite)))
    .orderBy(desc(libro.ano));

const capitulosDesde = (usuarioId: number, limite: number) =>
  db.select().from(capLibro)
    .where(and(eq(capLibro.usuario_id, usuarioId), gte(capLibro.ano, limite)))
    .orderBy(desc(capLibro.ano));

const tesisDesde = (usuarioId: number, limite: number) =>
  db
    .select({
      tesis_id: tesis.tesis_id,
      titulo_tesis: tesis.titulo_tesis,
      nombre_programa: tesis.nombre_programa,
      institucion: tesis.institucion,
      ano: tesis.ano,
      autor: tesis.autor,
      rol_guia: tesis.rol_guia,
      nivel_programa: tesis.nivel_programa,
      tesis_dirigida: tesis.tesis_dirigida,
      link_verificacion: tesis.link_verificacion,
    })
    .from(tesis)
    .where(and(eq(tesis.usuario_id, usuarioId), gte(tesis.ano, limite)))
    .orderBy(desc(tesis.ano));

const investigacionesDesde = (usuarioId: number, limite: number) =>
  db
    .select({
      investigacion_id: investigacion.investigacion_id,
      titulo: investigacion.titulo,
      fuente_financiamiento: investigacion.fuente_financiamiento,
      ano_adjudicacion: investigacion.ano_adjudicacion,
      periodo_ejecucion: investigacion.periodo_ejecucion,
      rol_proyecto: investigacion.rol_proyecto,
      link_verificacion: investigacion.link_verificacion,
    })
    .from(investigacion)
    .where(and(eq(investigacion.usuario_id, usuarioId), gte(investigacion.ano_adjudicacion, limite)))
    .orderBy(desc(investigacion.ano_adjudicacion));

const patentesDesde = (usuarioId: number, limite: number) =>
  db
    .select({
      patente_id: patente.patente_id,
      inventores: patente.inventores,
      nombre_patente: patente.nombre_patente,
      num_registro: patente.num_registro,
      fecha_solicitud: patente.fecha_solicitud,
      fecha_publicacion: patente.fecha_publicacion,
      estado: patente.estado,
      link_verificacion: patente.link_verificacion,
    })
    .from(patente)
    .where(and(eq(patente.usuario_id, usuarioId), gte(sql`YEAR(${patente.fecha_publicacion})`, limite)))
    .orderBy(desc(patente.fecha_publicacion));

const intervencionesDesde = (usuarioId: number, limite: number) =>
  db
    .select({
      proyecto_id: proyectosIntervencion.proyecto_id,
      titulo: proyectosIntervencion.titulo,
      fuente_financiamiento: proyectosIntervencion.fuente_financiamiento,
      ano_adjudicacion: proyectosIntervencion.ano_adjudicacion,
      periodo_ejecucion: proyectosIntervencion.periodo_ejecucion,
      rol_proyecto: proyectosIntervencion.rol_proyecto,
      link_verificacion: proyectosIntervencion.link_verificacion,
    })
    .from(proyectosIntervencion)
    .where(and(eq(proyectosIntervencion.usuario_id, usuarioId), gte(proyectosIntervencion.ano_adjudicacion, limite)))
    .orderBy(desc(proyectosIntervencion.ano_adjudicacion));

const consultoriasDesde = (usuarioId: number, limite: number) =>
  db
    .select({
      consultoria_id: consultorias.consultoria_id,
      titulo: consultorias.titulo,
      institucion_contratante: consultorias.institucion_contratante,
      ano_adjudicacion: consultorias.ano_adjudicacion,
      periodo_ejecucion: consultorias.periodo_ejecucion,
      objetivo: consultorias.objetivo,
      link_verificacion: consultorias.link_verificacion,
    })
    .from(consultorias)
    .where(and(eq(consultorias.usuario_id, usuarioId), gte(consultorias.ano_adjudicacion, limite)))
    .orderBy(desc(consultorias.ano_adjudicacion));

// ── Ficha (doctorado: 5 años / magíster: 10 años) ──────────────────────────

async function fichaBase(usuarioId: number, limite: number) {
  const [pubs, libros, capitulos, tesisRows, investigaciones, patentes] = await Promise.all([
    publicacionesDesde(usuarioId, limite),
    librosDesde(usuarioId, limite),
    capitulosDesde(usuarioId, limite),
    tesisDesde(usuarioId, limite),
    investigacionesDesde(usuarioId, limite),
    patentesDesde(usuarioId, limite),
  ]);
  return { publicaciones: pubs, libros, capitulos, tesis: tesisRows, investigaciones, patentes };
}

export async function getFichaByUsuario(usuarioId: number) {
  return fichaBase(usuarioId, new Date().getFullYear() - 5);
}

export async function getFichaByUsuarioMagister(usuarioId: number) {
  const limite = new Date().getFullYear() - 10;
  const [base, intervenciones, consultoriasRows] = await Promise.all([
    fichaBase(usuarioId, limite),
    intervencionesDesde(usuarioId, limite),
    consultoriasDesde(usuarioId, limite),
  ]);
  return { ...base, intervenciones, consultorias: consultoriasRows };
}

export type FichaBase = Awaited<ReturnType<typeof getFichaByUsuario>>;
export type FichaMagister = Awaited<ReturnType<typeof getFichaByUsuarioMagister>>;
