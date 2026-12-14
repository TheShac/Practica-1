import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";

// Valida req.body con un schema zod. Responde 400 con el primer mensaje de error.
export function validate(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      res.status(400).json({ message: result.error.issues[0]?.message ?? "Datos inválidos" });
      return;
    }
    req.body = result.data;
    next();
  };
}
