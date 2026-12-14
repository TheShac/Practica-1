import { z } from "zod";
import { bodySchema, opcional, requerido } from "#src/utils/validation.js";

export const proyectoSchema = bodySchema({
  titulo: requerido("El campo titulo es obligatorio"),
  fuente_financiamiento: opcional,
  ano_adjudicacion: opcional,
  periodo_ejecucion: opcional,
  rol_proyecto: opcional,
  link_verificacion: opcional,
});

export type ProyectoBody = z.infer<typeof proyectoSchema>;
