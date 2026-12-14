import { int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

export const categoria = mysqlTable("categoria", {
  categoria_id: int("categoria_id").autoincrement().primaryKey(),
  nombre: varchar("nombre", { length: 50 }).notNull(),
});
