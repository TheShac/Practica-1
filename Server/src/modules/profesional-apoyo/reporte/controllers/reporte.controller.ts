import type { Request, Response } from "express";
import { sendWorkbook } from "#src/utils/excel.js";
import * as reporteService from "#src/modules/profesional-apoyo/reporte/services/reporte.service.js";
import * as reporteExcel from "#src/modules/profesional-apoyo/reporte/services/reporte-excel.service.js";

// ── Reporte general ────────────────────────────────────────────────────────

export async function getReporteGeneral(req: Request, res: Response) {
  res.json(await reporteService.getReporteGeneral(reporteService.parseProgramaId(req.query.programa)));
}

export async function updateReporteGeneral(req: Request, res: Response) {
  const programaId = reporteService.parseProgramaId(req.query.programa);
  res.json(await reporteService.updateReporteGeneral(programaId, req.body?.reporte, req.body?.wosGlobal));
}

// ── Promedios ──────────────────────────────────────────────────────────────

export async function getPromedios(req: Request, res: Response) {
  res.json(await reporteService.getPromedios(reporteService.parseProgramaId(req.query.programa)));
}

export async function updatePromedios(req: Request, res: Response) {
  const programaId = reporteService.parseProgramaId(req.query.programa);
  res.json(await reporteService.updatePromedios(programaId, req.body ?? {}));
}

// ── Excel ──────────────────────────────────────────────────────────────────

export async function exportReporteGeneralExcel(req: Request, res: Response) {
  const programaId = reporteService.parseProgramaId(req.query.programa);
  const wb = await reporteExcel.buildReporteGeneralExcel(programaId);
  const label = programaId === 1 ? "magister" : "doctorado";
  await sendWorkbook(res, wb, `reporte_general_${label}_${new Date().getFullYear()}.xlsx`);
}
