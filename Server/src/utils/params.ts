import { badRequest } from "#src/utils/app-error.js";

// Convierte un parámetro de ruta (string) en id numérico válido.
export function toId(value: unknown, nombre = "id"): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw badRequest(`${nombre} inválido`);
  return id;
}

// Normaliza valores opcionales: "" / undefined / 0 → null (mismo criterio que `valor || null`).
export function orNull<T>(value: T | null | undefined | ""): T | null {
  return value ? (value as T) : null;
}

// Año opcional (columnas YEAR): "2023" | 2023 | "" | null → number | null.
export function toYear(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && n !== 0 ? n : null;
}

// Texto opcional: "" | undefined | null → null.
export function toText(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  return String(value);
}
