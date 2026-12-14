import { foreignKey, index, int, mysqlTable, text, varchar, year } from "drizzle-orm/mysql-core";
import { timestampsColumns, verificacionColumns } from "#src/utils/columns.js";
import { usuario } from "#src/modules/users/user/schema/user.schema.js";

export const consultorias = mysqlTable(
  "consultorias",
  {
    consultoria_id: int("consultoria_id").autoincrement().primaryKey(),
    usuario_id: int("usuario_id").notNull(),
    titulo: varchar("titulo", { length: 300 }).notNull(),
    institucion_contratante: varchar("institucion_contratante", { length: 200 }),
    ano_adjudicacion: year("ano_adjudicacion"),
    periodo_ejecucion: varchar("periodo_ejecucion", { length: 100 }),
    objetivo: text("objetivo"),
    ...verificacionColumns,
    ...timestampsColumns,
  },
  (t) => [
    index("usuario_id").on(t.usuario_id),
    foreignKey({ name: "consultorias_ibfk_1", columns: [t.usuario_id], foreignColumns: [usuario.usuario_id] })
      .onDelete("cascade"),
  ],
);
