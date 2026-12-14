import {
  foreignKey, int, mysqlTable, text, timestamp, tinyint, uniqueIndex, varchar,
} from "drizzle-orm/mysql-core";
import { usuario } from "#src/modules/users/user/schema/user.schema.js";

export const notificacion = mysqlTable(
  "notificacion",
  {
    notificacion_id: int("notificacion_id").autoincrement().primaryKey(),
    remitente_id: int("remitente_id").notNull(),
    asunto: varchar("asunto", { length: 200 }).notNull(),
    mensaje: text("mensaje").notNull(),
    es_global: tinyint("es_global").notNull().default(0),
    creado_en: timestamp("creado_en", { mode: "string" }).defaultNow(),
  },
  (t) => [
    foreignKey({ name: "fk_notif_remitente", columns: [t.remitente_id], foreignColumns: [usuario.usuario_id] })
      .onDelete("cascade"),
  ],
);

export const notificacionDestinatario = mysqlTable(
  "notificacion_destinatario",
  {
    id: int("id").autoincrement().primaryKey(),
    notificacion_id: int("notificacion_id").notNull(),
    usuario_id: int("usuario_id").notNull(),
    leido: tinyint("leido").notNull().default(0),
    leido_en: timestamp("leido_en", { mode: "string" }),
  },
  (t) => [
    uniqueIndex("uq_nd").on(t.notificacion_id, t.usuario_id),
    foreignKey({ name: "fk_nd_notif", columns: [t.notificacion_id], foreignColumns: [notificacion.notificacion_id] })
      .onDelete("cascade"),
    foreignKey({ name: "fk_nd_usuario", columns: [t.usuario_id], foreignColumns: [usuario.usuario_id] })
      .onDelete("cascade"),
  ],
);

export const notificacionGlobalLeido = mysqlTable(
  "notificacion_global_leido",
  {
    id: int("id").autoincrement().primaryKey(),
    notificacion_id: int("notificacion_id").notNull(),
    usuario_id: int("usuario_id").notNull(),
    leido_en: timestamp("leido_en", { mode: "string" }).defaultNow(),
  },
  (t) => [
    uniqueIndex("uq_ngl").on(t.notificacion_id, t.usuario_id),
    foreignKey({ name: "fk_ngl_notif", columns: [t.notificacion_id], foreignColumns: [notificacion.notificacion_id] })
      .onDelete("cascade"),
    foreignKey({ name: "fk_ngl_usuario", columns: [t.usuario_id], foreignColumns: [usuario.usuario_id] })
      .onDelete("cascade"),
  ],
);
