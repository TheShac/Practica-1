import { char, foreignKey, index, int, mysqlTable, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";
import { usuario } from "#src/modules/users/user/schema/user.schema.js";

// Una fila por inicio de sesión. El refresh token nunca se guarda en claro: solo su hash SHA-256.
export const sesion = mysqlTable(
  "sesion",
  {
    sesion_id: int("sesion_id").autoincrement().primaryKey(),
    usuario_id: int("usuario_id").notNull(),
    refresh_token_hash: char("refresh_token_hash", { length: 64 }).notNull(),
    // Hash anterior: permite que dos pestañas que renuevan a la vez no se cierren la sesión entre sí
    prev_refresh_hash: char("prev_refresh_hash", { length: 64 }),
    rotated_at: timestamp("rotated_at", { mode: "string" }),
    created_at: timestamp("created_at", { mode: "string" }).notNull().defaultNow(),
    last_activity_at: timestamp("last_activity_at", { mode: "string" }).notNull().defaultNow(),
    expires_at: timestamp("expires_at", { mode: "string" }).notNull(),
    revoked_at: timestamp("revoked_at", { mode: "string" }),
    ip: varchar("ip", { length: 45 }),
    user_agent: varchar("user_agent", { length: 255 }),
  },
  (t) => [
    uniqueIndex("uq_sesion_refresh").on(t.refresh_token_hash),
    index("idx_sesion_prev_refresh").on(t.prev_refresh_hash),
    index("idx_sesion_usuario").on(t.usuario_id),
    foreignKey({ name: "fk_sesion_usuario", columns: [t.usuario_id], foreignColumns: [usuario.usuario_id] })
      .onDelete("cascade"),
  ],
);
