import { z } from "zod";

// Campo obligatorio con el mismo criterio que el código original (`!valor` → error).
export const requerido = (message: string) =>
  z.any().refine((v) => Boolean(typeof v === "string" ? v.trim() : v), { message });

// Campo opcional de texto/número que puede venir vacío o null.
export const opcional = z.union([z.string(), z.number(), z.null()]).optional();

// Body "suelto": valida lo declarado y deja pasar el resto sin tocarlo.
export const bodySchema = <T extends z.ZodRawShape>(shape: T) => z.looseObject(shape);
