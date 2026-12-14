import type { Response } from "express";
import type { Workbook } from "exceljs";

// Envía un workbook de ExcelJS como descarga .xlsx
export async function sendWorkbook(res: Response, wb: Workbook, filename: string) {
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename=${filename}`);
  await wb.xlsx.write(res);
  res.end();
}
