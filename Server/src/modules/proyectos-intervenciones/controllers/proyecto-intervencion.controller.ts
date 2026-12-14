import type { Request, Response } from "express";
import { toId } from "#src/utils/params.js";
import { delAcademico, propio } from "#src/utils/requester.js";
import * as service from "#src/modules/proyectos-intervenciones/services/proyecto-intervencion.service.js";

// Los mismos handlers sirven a ambos portales; cambia de quién son los registros.
const handlers = (owner: (req: Request) => number) => ({
  list: async (req: Request, res: Response) => {
    res.json(await service.list(owner(req)));
  },
  create: async (req: Request, res: Response) => {
    res.status(201).json(await service.create(owner(req), req.body));
  },
  update: async (req: Request, res: Response) => {
    res.json(await service.update(toId(req.params.id), owner(req), req.body));
  },
  remove: async (req: Request, res: Response) => {
    res.json(await service.remove(toId(req.params.id), owner(req)));
  },
});

export const academico = handlers(propio);
export const secretaria = handlers(delAcademico);
