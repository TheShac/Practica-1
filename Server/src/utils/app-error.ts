// Error de negocio con status HTTP. El error.middleware lo traduce a { message }.
export class AppError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const badRequest = (message: string) => new AppError(400, message);
export const forbidden = (message = "No autorizado") => new AppError(403, message);
export const notFound = (message: string) => new AppError(404, message);
