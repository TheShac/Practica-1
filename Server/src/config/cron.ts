import cron from "node-cron";
import { sql } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { limpiarSesiones } from "#src/modules/users/auth/services/sesion.service.js";

async function borrarSesionesAntiguas() {
  try {
    const borradas = await limpiarSesiones();
    console.log(`[cron] Sesiones antiguas eliminadas: ${borradas}`);
  } catch (err) {
    console.error("[cron] Error limpiando sesiones:", (err as Error).message);
  }
}

export function initCron() {
  cron.schedule(
    "0 8,11,15,19 * * *",
    async () => {
      try {
        await db.execute(sql`SELECT 1`);
        const horaActual = new Date().toLocaleString("es-CL", {
          timeZone: "America/Santiago",
          hour12: false,
        });
        console.log(`[cron] Ping a la BD exitoso a las: ${horaActual}`);
      } catch (err) {
        console.error("[cron] Error en ping a la BD:", (err as Error).message);
      }
    },
    { timezone: "America/Santiago" },
  );

  // Limpieza de sesiones: al iniciar (por si el servidor estuvo apagado a las 03:00) y cada día
  void borrarSesionesAntiguas();
  cron.schedule("0 3 * * *", borrarSesionesAntiguas, { timezone: "America/Santiago" });

  console.log("[cron] Job de ping inicializado — corre a las 08:00, 11:00, 15:00 y 19:00 (Chile)");
}
