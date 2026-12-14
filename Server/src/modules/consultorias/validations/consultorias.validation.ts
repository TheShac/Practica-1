import { z } from "zod";
import { bodySchema, opcional, requerido } from "#src/utils/validation.js";

const campos = {
  institucion_contratante: opcional,
  ano_adjudicacion: opcional,
  periodo_ejecucion: opcional,
  objetivo: opcional,
  link_verificacion: opcional,
};

export const createConsultoriaSchema = bodySchema({ titulo: requerido("Título obligatorio"), ...campos });
export const updateConsultoriaSchema = bodySchema({ titulo: opcional, ...campos });

export type ConsultoriaBody = z.infer<typeof updateConsultoriaSchema>;
