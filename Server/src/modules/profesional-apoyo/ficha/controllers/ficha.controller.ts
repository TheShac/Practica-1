import type { Request, Response } from "express";
import { toId } from "#src/utils/params.js";
import { sendWorkbook } from "#src/utils/excel.js";
import * as fichaService from "#src/modules/profesional-apoyo/ficha/services/ficha.service.js";
import * as fichaExcel from "#src/modules/profesional-apoyo/ficha/services/ficha-excel.service.js";

export async function getFichaAcademica(req: Request, res: Response) {
  res.json(await fichaService.getFichaByUsuario(toId(req.params.usuarioId)));
}

export async function exportFichaAcademicaExcel(req: Request, res: Response) {
  const usuarioId = toId(req.params.usuarioId);
  await sendWorkbook(res, await fichaExcel.buildFichaExcel(usuarioId), `ficha_${usuarioId}.xlsx`);
}

export async function exportFichaAcademicaMagisterExcel(req: Request, res: Response) {
  const usuarioId = toId(req.params.usuarioId);
  await sendWorkbook(res, await fichaExcel.buildFichaMagisterExcel(usuarioId), `ficha_magister_${usuarioId}.xlsx`);
}
