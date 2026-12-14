import type { AuthUser } from "#src/middlewares/auth.middleware.js";

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};
