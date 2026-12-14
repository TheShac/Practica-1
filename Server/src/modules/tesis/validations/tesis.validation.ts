import { z } from "zod";
import { bodySchema, opcional, requerido } from "#src/utils/validation.js";
import { NIVELES_PROGRAMA, ROLES_GUIA } from "#src/modules/tesis/schema/tesis.schema.js";

const FALTAN = "Faltan campos obligatorios";

export const createTesisSchema = bodySchema({
  titulo_tesis: requerido(FALTAN),
  autor: requerido(FALTAN),
  ano: requerido(FALTAN),
  rol_guia: requerido(FALTAN).refine((v) => ROLES_GUIA.includes(v), { message: "Rol guía inválido" }),
  nivel_programa: requerido(FALTAN).refine((v) => NIVELES_PROGRAMA.includes(v), {
    message: "Nivel programa inválido",
  }),
  nombre_programa: opcional,
  institucion: opcional,
  tesis_dirigida: opcional,
  link_verificacion: opcional,
});

export type TesisBody = z.infer<typeof createTesisSchema>;
