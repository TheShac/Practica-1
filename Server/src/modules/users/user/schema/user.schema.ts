import {
  foreignKey, index, int, mysqlEnum, mysqlTable, text, uniqueIndex, varchar, year,
} from "drizzle-orm/mysql-core";

// ── Catálogos ──────────────────────────────────────────────────────────────

export const rol = mysqlTable(
  "rol",
  {
    rol_id: int("rol_id").autoincrement().primaryKey(),
    nombre: varchar("nombre", { length: 100 }).notNull(),
  },
  (t) => [uniqueIndex("nombre").on(t.nombre)],
);

export const rolAcademico = mysqlTable(
  "rol_academico",
  {
    rolaca_id: int("rolaca_id").autoincrement().primaryKey(),
    tipo_academico: varchar("tipo_academico", { length: 100 }).notNull(),
  },
  (t) => [uniqueIndex("tipo_academico").on(t.tipo_academico)],
);

export const programa = mysqlTable(
  "programa",
  {
    programa_id: int("programa_id").autoincrement().primaryKey(),
    nombre: mysqlEnum("nombre", ["MAGISTER", "DOCTORADO"]).notNull(),
  },
  (t) => [uniqueIndex("nombre").on(t.nombre)],
);

// ── Usuario ────────────────────────────────────────────────────────────────

export const usuario = mysqlTable(
  "usuario",
  {
    usuario_id: int("usuario_id").autoincrement().primaryKey(),
    rut: varchar("rut", { length: 15 }).notNull(),
    primer_nombre: varchar("primer_nombre", { length: 100 }).notNull(),
    segundo_nombre: varchar("segundo_nombre", { length: 100 }),
    primer_apellido: varchar("primer_apellido", { length: 100 }).notNull(),
    segundo_apellido: varchar("segundo_apellido", { length: 100 }),
    ano_ingreso: year("ano_ingreso"),
    telefono: varchar("telefono", { length: 20 }),
    contrasena: varchar("contrasena", { length: 255 }).notNull(),
    lineas_investigacion: text("lineas_investigacion"),
    rol_id: int("rol_id").notNull(),
  },
  (t) => [
    uniqueIndex("rut").on(t.rut),
    index("rol_id").on(t.rol_id),
    foreignKey({ name: "usuario_ibfk_1", columns: [t.rol_id], foreignColumns: [rol.rol_id] }),
  ],
);

export const usuarioPrograma = mysqlTable(
  "usuario_programa",
  {
    id: int("id").autoincrement().primaryKey(),
    usuario_id: int("usuario_id").notNull(),
    programa_id: int("programa_id").notNull(),
    rolaca_id: int("rolaca_id").notNull(),
  },
  (t) => [
    uniqueIndex("uq_usuario_programa").on(t.usuario_id, t.programa_id),
    foreignKey({ name: "fk_up_programa", columns: [t.programa_id], foreignColumns: [programa.programa_id] }),
    foreignKey({ name: "fk_up_rolaca", columns: [t.rolaca_id], foreignColumns: [rolAcademico.rolaca_id] }),
    foreignKey({ name: "fk_up_usuario", columns: [t.usuario_id], foreignColumns: [usuario.usuario_id] })
      .onDelete("cascade"),
  ],
);

// ── Datos de perfil ────────────────────────────────────────────────────────

export const mail = mysqlTable(
  "mail",
  {
    mail_id: int("mail_id").autoincrement().primaryKey(),
    mail: varchar("mail", { length: 150 }).notNull(),
    usuario_id: int("usuario_id").notNull(),
  },
  (t) => [
    uniqueIndex("mail").on(t.mail),
    index("usuario_id").on(t.usuario_id),
    foreignKey({ name: "mail_ibfk_1", columns: [t.usuario_id], foreignColumns: [usuario.usuario_id] })
      .onDelete("cascade"),
  ],
);

export const gradoAcademico = mysqlTable(
  "grado_academico",
  {
    grado_id: int("grado_id").autoincrement().primaryKey(),
    usuario_id: int("usuario_id").notNull(),
    nombre_grado: varchar("nombre_grado", { length: 100 }).notNull(),
    institucion_grado: varchar("institucion_grado", { length: 200 }),
    pais_grado: varchar("pais_grado", { length: 100 }),
    ano_grado: year("ano_grado"),
  },
  (t) => [
    index("usuario_id").on(t.usuario_id),
    foreignKey({ name: "grado_academico_ibfk_1", columns: [t.usuario_id], foreignColumns: [usuario.usuario_id] })
      .onDelete("cascade"),
  ],
);

export const titulacion = mysqlTable(
  "titulacion",
  {
    titulo_id: int("titulo_id").autoincrement().primaryKey(),
    usuario_id: int("usuario_id").notNull(),
    titulo: varchar("titulo", { length: 200 }).notNull(),
    institucion_titulacion: varchar("institucion_titulacion", { length: 200 }),
    pais_titulacion: varchar("pais_titulacion", { length: 100 }),
    ano_titulacion: year("ano_titulacion"),
  },
  (t) => [
    index("usuario_id").on(t.usuario_id),
    foreignKey({ name: "titulacion_ibfk_1", columns: [t.usuario_id], foreignColumns: [usuario.usuario_id] })
      .onDelete("cascade"),
  ],
);
