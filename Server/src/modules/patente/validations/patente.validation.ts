import { z } from "zod";
import { bodySchema, opcional, requerido } from "#src/utils/validation.js";

const campos = {
  inventores: opcional,
  num_registro: opcional,
  fecha_solicitud: opcional,
  fecha_publicacion: opcional,
  estado: opcional,
  link_verificacion: opcional,
};

export const createPatenteSchema = bodySchema({ nombre_patente: requerido("Nombre obligatorio"), ...campos });
export const updatePatenteSchema = bodySchema({ nombre_patente: opcional, ...campos });

export type PatenteBody = z.infer<typeof updatePatenteSchema>;
