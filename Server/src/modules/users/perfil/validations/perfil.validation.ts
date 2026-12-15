import { z } from "zod";
import { bodySchema, opcional, requerido } from "#src/utils/validation.js";

// Perfil básico (Secretaria / Admin): datos personales y correos
export const perfilBasicoSchema = bodySchema({
  primer_nombre: requerido("El primer nombre es obligatorio"),
  segundo_nombre: opcional,
  primer_apellido: requerido("El primer apellido es obligatorio"),
  segundo_apellido: opcional,
  telefono: opcional,
  correos: z
    .array(z.object({ mail: z.string().trim().email("Correo inválido").or(z.literal("")) }).loose())
    .optional()
    .default([]),
});

export type PerfilBasicoBody = z.infer<typeof perfilBasicoSchema>;
