import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/modules/**/schema/*.schema.ts",
  out: "./drizzle",
  dialect: "mysql",
  dbCredentials: {
    host: process.env.DB_HOST as string,
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER as string,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME as string,
  },
});
