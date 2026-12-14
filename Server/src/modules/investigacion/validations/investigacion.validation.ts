import { z } from "zod";
import { bodySchema, opcional, requerido } from "#src/utils/validation.js";

const campos = {
  fuente_financiamiento: opcional,
  ano_adjudicacion: opcional,
  periodo_ejecucion: opcional,
  rol_proyecto: opcional,
  link_verificacion: opcional,
};

export const createInvestigacionSchema = bodySchema({ titulo: requerido("Título obligatorio"), ...campos });
export const updateInvestigacionSchema = bodySchema({ titulo: opcional, ...campos });

export type InvestigacionBody = z.infer<typeof updateInvestigacionSchema>;
