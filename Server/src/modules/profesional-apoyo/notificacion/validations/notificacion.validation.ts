import { z } from "zod";
import { bodySchema, requerido } from "#src/utils/validation.js";

export const enviarNotificacionSchema = bodySchema({
  asunto: requerido("Asunto y mensaje son obligatorios"),
  mensaje: requerido("Asunto y mensaje son obligatorios"),
  es_global: z.any().optional(),
  destinatarios: z.array(z.coerce.number()).optional().default([]),
}).refine((b) => Boolean(b.es_global) || b.destinatarios.length > 0, {
  message: "Debes seleccionar al menos un destinatario",
});

export type EnviarNotificacionBody = z.infer<typeof enviarNotificacionSchema>;
