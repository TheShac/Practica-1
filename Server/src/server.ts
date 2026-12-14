import app from "#src/app.js";
import { env } from "#src/config/env.js";
import { initCron } from "#src/config/cron.js";

app.listen(env.PORT, () => {
  console.log(`Servidor corriendo en puerto ${env.PORT}`);
  initCron();
});
