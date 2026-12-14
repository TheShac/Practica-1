import { foreignKey, index, int, mysqlEnum, mysqlTable, varchar, year } from "drizzle-orm/mysql-core";
import { timestampsColumns, verificacionColumns } from "#src/utils/columns.js";
import { usuario } from "#src/modules/users/user/schema/user.schema.js";

export const NIVELES_PROGRAMA = ["MAGISTER", "DOCTORADO"] as const;
export const ROLES_GUIA = ["GUIA", "CO_GUIA"] as const;

export const tesis = mysqlTable(
  "tesis",
  {
    tesis_id: int("tesis_id").autoincrement().primaryKey(),
    usuario_id: int("usuario_id").notNull(),
    titulo_tesis: varchar("titulo_tesis", { length: 300 }).notNull(),
    nombre_programa: varchar("nombre_programa", { length: 200 }),
    institucion: varchar("institucion", { length: 200 }),
    tesis_dirigida: mysqlEnum("tesis_dirigida", ["Si", "No"]),
    ano: year("ano"),
    autor: varchar("autor", { length: 200 }),
    rol_guia: mysqlEnum("rol_guia", ROLES_GUIA).notNull(),
    nivel_programa: mysqlEnum("nivel_programa", NIVELES_PROGRAMA).notNull(),
    ...verificacionColumns,
    ...timestampsColumns,
  },
  (t) => [
    index("usuario_id").on(t.usuario_id),
    foreignKey({ name: "tesis_ibfk_1", columns: [t.usuario_id], foreignColumns: [usuario.usuario_id] })
      .onDelete("cascade"),
  ],
);
