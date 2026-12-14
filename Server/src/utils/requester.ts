import type { Request } from "express";
import { currentUser } from "#src/middlewares/auth.middleware.js";
import { toId } from "#src/utils/params.js";

// usuario_id sobre el que opera la request:
//  - portal académico → el propio usuario del token
//  - portal secretaria → el :usuarioId de la ruta (validado por requireAcademicoParam)
export const propio = (req: Request) => currentUser(req).usuario_id;
export const delAcademico = (req: Request) => toId(req.params.usuarioId, "usuarioId");
