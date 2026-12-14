import { foreignKey, index, int, mysqlTable, varchar, year } from "drizzle-orm/mysql-core";
import { timestampsColumns, verificacionColumns } from "#src/utils/columns.js";
import { usuario } from "#src/modules/users/user/schema/user.schema.js";

export const proyectosIntervencion = mysqlTable(
  "proyectos_intervencion",
  {
    proyecto_id: int("proyecto_id").autoincrement().primaryKey(),
    usuario_id: int("usuario_id").notNull(),
    titulo: varchar("titulo", { length: 300 }).notNull(),
    fuente_financiamiento: varchar("fuente_financiamiento", { length: 200 }),
    ano_adjudicacion: year("ano_adjudicacion"),
    periodo_ejecucion: varchar("periodo_ejecucion", { length: 100 }),
    rol_proyecto: varchar("rol_proyecto", { length: 150 }),
    ...verificacionColumns,
    ...timestampsColumns,
  },
  (t) => [
    index("usuario_id").on(t.usuario_id),
    foreignKey({ name: "proyectos_intervencion_ibfk_1", columns: [t.usuario_id], foreignColumns: [usuario.usuario_id] })
      .onDelete("cascade"),
  ],
);
