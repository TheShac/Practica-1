import { z } from "zod";
import { bodySchema, requerido } from "#src/utils/validation.js";

export const loginSchema = bodySchema({
  rut: requerido("rut y password son requeridos"),
  password: requerido("rut y password son requeridos"),
});

export type LoginBody = z.infer<typeof loginSchema>;
