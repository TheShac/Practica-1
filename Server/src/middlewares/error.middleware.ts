import type { NextFunction, Request, Response } from "express";
import { AppError } from "#src/utils/app-error.js";

// Errores de MySQL que tienen sentido para el usuario (Drizzle los envuelve en `cause`).
const MYSQL_ERRORS: Record<string, { status: number; message: string }> = {
  ER_DUP_ENTRY: { status: 409, message: "Ya existe un registro con esos datos" },
  ER_ROW_IS_REFERENCED_2: { status: 409, message: "No se puede eliminar: el registro está en uso" },
  ER_NO_REFERENCED_ROW_2: { status: 400, message: "Referencia inválida a otro registro" },
};

function mysqlCode(err: unknown): string | undefined {
  const e = err as { code?: string; cause?: { code?: string } };
  return e?.code ?? e?.cause?.code;
}

export function errorMiddleware(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    res.status(err.status).json({ message: err.message, ...(err.code && { code: err.code }) });
    return;
  }

  const known = MYSQL_ERRORS[mysqlCode(err) ?? ""];
  if (known) {
    res.status(known.status).json({ message: known.message });
    return;
  }

  console.error(err);
  // Errores de parseo de body (express.json) traen status 400
  const status = (err as { status?: number }).status ?? 500;
  const message = status === 500 ? "Error interno del servidor" : (err as Error).message;
  res.status(status).json({ message });
}
