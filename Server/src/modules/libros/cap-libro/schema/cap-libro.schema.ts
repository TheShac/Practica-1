import { foreignKey, index, int, mysqlTable, text, varchar, year } from "drizzle-orm/mysql-core";
import { timestampsColumns, verificacionColumns } from "#src/utils/columns.js";
import { usuario } from "#src/modules/users/user/schema/user.schema.js";

export const capLibro = mysqlTable(
  "cap_libro",
  {
    cap_id: int("cap_id").autoincrement().primaryKey(),
    usuario_id: int("usuario_id").notNull(),
    nombre_capitulo: varchar("nombre_capitulo", { length: 300 }).notNull(),
    nombre_libro: varchar("nombre_libro", { length: 300 }),
    editorial: varchar("editorial", { length: 200 }),
    lugar: varchar("lugar", { length: 200 }),
    ano: year("ano"),
    autor_principal: varchar("autor_principal", { length: 200 }),
    autores: text("autores"),
    ...verificacionColumns,
    estado: varchar("estado", { length: 100 }),
    ...timestampsColumns,
  },
  (t) => [
    index("usuario_id").on(t.usuario_id),
    foreignKey({ name: "cap_libro_ibfk_1", columns: [t.usuario_id], foreignColumns: [usuario.usuario_id] })
      .onDelete("cascade"),
  ],
);
