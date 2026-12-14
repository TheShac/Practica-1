import { date, foreignKey, index, int, mysqlTable, text, varchar } from "drizzle-orm/mysql-core";
import { timestampsColumns, verificacionColumns } from "#src/utils/columns.js";
import { usuario } from "#src/modules/users/user/schema/user.schema.js";

export const patente = mysqlTable(
  "patente",
  {
    patente_id: int("patente_id").autoincrement().primaryKey(),
    usuario_id: int("usuario_id").notNull(),
    inventores: text("inventores"),
    nombre_patente: varchar("nombre_patente", { length: 300 }),
    num_registro: varchar("num_registro", { length: 100 }),
    fecha_solicitud: date("fecha_solicitud", { mode: "string" }),
    fecha_publicacion: date("fecha_publicacion", { mode: "string" }),
    estado: varchar("estado", { length: 100 }),
    ...verificacionColumns,
    ...timestampsColumns,
  },
  (t) => [
    index("usuario_id").on(t.usuario_id),
    foreignKey({ name: "patente_ibfk_1", columns: [t.usuario_id], foreignColumns: [usuario.usuario_id] })
      .onDelete("cascade"),
  ],
);
