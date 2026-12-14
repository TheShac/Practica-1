import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.string().default("development"),
  PORT: z.coerce.number().default(4000),

  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().default(3306),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().default(""),
  DB_NAME: z.string().min(1),

  FRONTEND_URL: z.string().optional(),

  JWT_SECRET: z.string().min(1),
  // Vida del access token (corta: se renueva solo mientras el usuario esté activo)
  JWT_EXPIRES_IN: z.string().default("15m"),

  // Sesión: cierre por inactividad y duración máxima absoluta
  SESSION_IDLE_MINUTES: z.coerce.number().positive().default(30),
  SESSION_MAX_HOURS: z.coerce.number().positive().default(12),

  BCRYPT_SALT_ROUNDS: z.coerce.number().default(10),

});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const faltantes = parsed.error.issues.map((i) => i.path.join(".")).join(", ");
  throw new Error(`Variables de entorno inválidas o faltantes: ${faltantes}`);
}

export const env = parsed.data;
