import { migrate } from "drizzle-orm/mysql2/migrator";
import { db, pool } from "#src/config/db.js";

await migrate(db, { migrationsFolder: "./drizzle" });
await pool.end();
console.log("Migraciones aplicadas");
