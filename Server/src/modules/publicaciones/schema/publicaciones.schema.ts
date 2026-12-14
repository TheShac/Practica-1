import { foreignKey, index, int, mysqlTable, text, varchar, year } from "drizzle-orm/mysql-core";
import { timestampsColumns, verificacionColumns } from "#src/utils/columns.js";
import { usuario } from "#src/modules/users/user/schema/user.schema.js";
import { categoria } from "#src/modules/categorias/schema/categorias.schema.js";

export const publicaciones = mysqlTable(
  "publicaciones",
  {
    publicacion_id: int("publicacion_id").autoincrement().primaryKey(),
    usuario_id: int("usuario_id").notNull(),
    categoria_id: int("categoria_id").notNull(),
    titulo_articulo: varchar("titulo_articulo", { length: 300 }).notNull(),
    nombre_revista: varchar("nombre_revista", { length: 200 }),
    ISSN: varchar("ISSN", { length: 50 }),
    ano: year("ano"),
    autor_principal: varchar("autor_principal", { length: 200 }),
    autores: text("autores"),
    ...verificacionColumns,
    estado: varchar("estado", { length: 100 }),
    ...timestampsColumns,
  },
  (t) => [
    index("usuario_id").on(t.usuario_id),
    index("categoria_id").on(t.categoria_id),
    foreignKey({ name: "publicaciones_ibfk_1", columns: [t.usuario_id], foreignColumns: [usuario.usuario_id] })
      .onDelete("cascade"),
    foreignKey({ name: "publicaciones_ibfk_2", columns: [t.categoria_id], foreignColumns: [categoria.categoria_id] }),
  ],
);
