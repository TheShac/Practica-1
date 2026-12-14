import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";

import { env } from "#src/config/env.js";
import apiRouter from "#src/routes/index.routes.js";
import { globalLimiter } from "#src/middlewares/rateLimiter.middleware.js";
import { errorMiddleware } from "#src/middlewares/error.middleware.js";
import { notFoundMiddleware } from "#src/middlewares/notFound.middleware.js";

const app = express();

app.set("trust proxy", 1);

app.use(morgan("dev"));
const corsOptions: cors.CorsOptions = {
  origin: env.FRONTEND_URL,
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};
app.options("/{*path}", cors(corsOptions));
app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Único punto de entrada a la API ───────────────────────────────────────
app.use("/api", globalLimiter, apiRouter);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
