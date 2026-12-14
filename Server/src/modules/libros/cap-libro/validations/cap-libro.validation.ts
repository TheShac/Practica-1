import { z } from "zod";
import { bodySchema, opcional, requerido } from "#src/utils/validation.js";

export const capLibroSchema = bodySchema({
  nombre_capitulo: requerido("nombre_capitulo es obligatorio"),
  nombre_libro: opcional,
  editorial: opcional,
  lugar: opcional,
  ano: opcional,
  autor_principal: opcional,
  autores: opcional,
  link_verificacion: opcional,
  estado: opcional,
});

export type CapLibroBody = z.infer<typeof capLibroSchema>;
