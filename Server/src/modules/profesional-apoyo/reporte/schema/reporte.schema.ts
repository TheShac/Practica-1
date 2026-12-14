import {
  decimal, foreignKey, int, mysqlEnum, mysqlTable, timestamp, uniqueIndex,
} from "drizzle-orm/mysql-core";
import { programa, usuario } from "#src/modules/users/user/schema/user.schema.js";

const actualizadoEn = () =>
  timestamp("actualizado_en", { mode: "string" }).defaultNow().onUpdateNow();

const contador = (name: string) => int(name).default(0);
const promedio = (name: string) => decimal(name, { precision: 5, scale: 1 }).default("0.0");

export const reporteAcademico = mysqlTable(
  "reporte_academico",
  {
    id: int("id").autoincrement().primaryKey(),
    usuario_id: int("usuario_id").notNull(),
    programa_id: int("programa_id").notNull().default(1),
    total_wos_scopus_5_anios: contador("total_wos_scopus_5_anios"),
    total_scielo_5_anios: contador("total_scielo_5_anios"),
    otros_articulos: contador("otros_articulos"),
    libros_area: contador("libros_area"),
    libros_otro: contador("libros_otro"),
    cap_area: contador("cap_area"),
    cap_otro: contador("cap_otro"),
    edicion_area: contador("edicion_area"),
    edicion_otro: contador("edicion_otro"),
    proyectos_fondecyt: contador("proyectos_fondecyt"),
    otros_proyectos: contador("otros_proyectos"),
    actualizado_en: actualizadoEn(),
  },
  (t) => [
    uniqueIndex("uq_usuario_programa").on(t.usuario_id, t.programa_id),
    foreignKey({ name: "fk_ra_programa", columns: [t.programa_id], foreignColumns: [programa.programa_id] }),
    foreignKey({ name: "reporte_academico_ibfk_1", columns: [t.usuario_id], foreignColumns: [usuario.usuario_id] })
      .onDelete("cascade"),
  ],
);

export const reportePromedios = mysqlTable(
  "reporte_promedios",
  {
    id: int("id").autoincrement().primaryKey(),
    programa_id: int("programa_id").notNull().default(1),
    prom_wos_claustro: promedio("prom_wos_claustro"),
    prom_wos_cuerpo: promedio("prom_wos_cuerpo"),
    prom_wos_acad_claustro: promedio("prom_wos_acad_claustro"),
    prom_wos_acad_cuerpo: promedio("prom_wos_acad_cuerpo"),
    prom_libros_claustro: promedio("prom_libros_claustro"),
    prom_libros_cuerpo: promedio("prom_libros_cuerpo"),
    prom_fondecyt_claustro: promedio("prom_fondecyt_claustro"),
    prom_fondecyt_cuerpo: promedio("prom_fondecyt_cuerpo"),
    actualizado_en: actualizadoEn(),
  },
  (t) => [
    uniqueIndex("uq_prom_programa").on(t.programa_id),
    foreignKey({ name: "fk_prom_programa", columns: [t.programa_id], foreignColumns: [programa.programa_id] }),
  ],
);

export const reporteWosGlobal = mysqlTable(
  "reporte_wos_global",
  {
    id: int("id").autoincrement().primaryKey(),
    programa_id: int("programa_id").notNull().default(1),
    tipo_academico: mysqlEnum("tipo_academico", ["Claustro", "Colaborador"]).notNull(),
    total_wos: int("total_wos").default(0),
    actualizado_en: actualizadoEn(),
  },
  (t) => [
    uniqueIndex("uq_wos_programa_tipo").on(t.programa_id, t.tipo_academico),
    foreignKey({ name: "fk_wos_programa", columns: [t.programa_id], foreignColumns: [programa.programa_id] }),
  ],
);
