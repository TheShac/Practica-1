import { z } from "zod";
import { bodySchema, opcional, requerido } from "#src/utils/validation.js";

export const publicacionSchema = bodySchema({
  categoria_id: requerido("categoria_id y titulo_articulo son obligatorios"),
  titulo_articulo: requerido("categoria_id y titulo_articulo son obligatorios"),
  nombre_revista: opcional,
  ISSN: opcional,
  ano: opcional,
  autor_principal: opcional,
  autores: opcional,
  link_verificacion: opcional,
  estado: opcional,
});

export type PublicacionBody = z.infer<typeof publicacionSchema>;
