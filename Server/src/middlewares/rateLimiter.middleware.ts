import rateLimit from "express-rate-limit";

export const loginLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Demasiados intentos de inicio de sesión. Intenta nuevamente en 5 minutos.",
  },
  skipSuccessfulRequests: true,
});

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  // Las peticiones OPTIONS (preflight de CORS) no cuentan para el límite
  skip: (req) => req.method === "OPTIONS",
  message: { message: "Demasiadas solicitudes. Intenta más tarde." },
});

// Cambio de clave: limita intentos para no poder adivinar la clave actual probando.
export const cambiarClaveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { message: "Demasiados intentos de cambio de clave. Intenta nuevamente en 15 minutos." },
});
