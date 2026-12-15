import { z } from "zod";
import { bodySchema, requerido } from "#src/utils/validation.js";
import { validarClave } from "#src/utils/password-policy.js";

export const loginSchema = bodySchema({
  rut: requerido("rut y password son requeridos"),
  password: requerido("rut y password son requeridos"),
});

export type LoginBody = z.infer<typeof loginSchema>;

const FALTAN = "Completa la clave actual, la nueva y su confirmación";

export const cambiarClaveSchema = z
  .object({
    actual: z.string({ error: FALTAN }).min(1, FALTAN),
    nueva: z.string({ error: FALTAN }).min(1, FALTAN),
    confirmacion: z.string({ error: FALTAN }).min(1, FALTAN),
  })
  .superRefine((b, ctx) => {
    const error = validarClave(b.nueva);
    if (error) ctx.addIssue({ code: "custom", message: error, path: ["nueva"] });
    if (b.nueva !== b.confirmacion) {
      ctx.addIssue({ code: "custom", message: "Las contraseñas nuevas deben coincidir", path: ["confirmacion"] });
    }
    if (b.nueva === b.actual) {
      ctx.addIssue({ code: "custom", message: "La nueva clave debe ser distinta de la actual", path: ["nueva"] });
    }
  });

export type CambiarClaveBody = z.infer<typeof cambiarClaveSchema>;
