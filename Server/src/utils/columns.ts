import { text, timestamp, varchar } from "drizzle-orm/mysql-core";

// Columnas comunes a todas las tablas de producción científica.
export const verificacionColumns = {
  link_verificacion: text("link_verificacion"),
  google_drive_id: varchar("google_drive_id", { length: 255 }),
};

export const timestampsColumns = {
  created_at: timestamp("created_at", { mode: "string" }).defaultNow(),
  updated_at: timestamp("updated_at", { mode: "string" }).defaultNow().onUpdateNow(),
};
