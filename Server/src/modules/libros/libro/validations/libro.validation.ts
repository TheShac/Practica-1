import { z } from "zod";
import { bodySchema, opcional, requerido } from "#src/utils/validation.js";

export const libroSchema = bodySchema({
  nombre_libro: requerido("nombre_libro es obligatorio"),
  editorial: opcional,
  lugar: opcional,
  ano: opcional,
  autor_principal: opcional,
  autores: opcional,
  link_verificacion: opcional,
  estado: opcional,
});

export type LibroBody = z.infer<typeof libroSchema>;
