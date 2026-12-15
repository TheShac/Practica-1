import ExcelJS, { type Borders, type CellValue, type Fill, type Worksheet } from "exceljs";
import { notFound } from "#src/utils/app-error.js";
import { getAcademicoFullProfile } from "#src/modules/users/perfil/services/perfil.service.js";
import { getProgramasDeUsuario } from "#src/modules/users/user/services/user.service.js";
import {
  getFichaByUsuario, getFichaByUsuarioMagister, type FichaBase, type FichaMagister,
} from "#src/modules/profesional-apoyo/ficha/services/ficha.service.js";

type Perfil = NonNullable<Awaited<ReturnType<typeof getAcademicoFullProfile>>>;

// ── Helpers de estilo ──────────────────────────────────────────────────────

const GRAY_FILL: Fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFD9D9D9" } };
const THIN_BORDER: Partial<Borders> = {
  top: { style: "thin" }, left: { style: "thin" },
  bottom: { style: "thin" }, right: { style: "thin" },
};

function writeSectionTitle(sheet: Worksheet, rowNum: number, text: string, numCols = 8) {
  const cell = sheet.getCell(rowNum, 1);
  cell.value = text;
  cell.font = { bold: true };
  cell.fill = GRAY_FILL;
  cell.alignment = { wrapText: false, vertical: "middle" };
  for (let c = 2; c <= numCols; c++) sheet.getCell(rowNum, c).fill = GRAY_FILL;
  sheet.getRow(rowNum).height = 15;
}

function writeSubTitle(sheet: Worksheet, rowNum: number, text: string) {
  sheet.getCell(rowNum, 1).value = text;
  sheet.getCell(rowNum, 1).font = { bold: true };
  sheet.getRow(rowNum).height = 15;
}

function writeTableHeader(sheet: Worksheet, rowNum: number, headers: string[]) {
  headers.forEach((h, i) => {
    const cell = sheet.getCell(rowNum, i + 1);
    cell.value = h;
    cell.fill = GRAY_FILL;
    cell.border = THIN_BORDER;
    cell.alignment = { wrapText: true, horizontal: "center", vertical: "middle" };
  });
  sheet.getRow(rowNum).height = 45;
}

function writeEmptyDataRow(sheet: Worksheet, rowNum: number, numCols: number) {
  for (let c = 1; c <= numCols; c++) {
    const cell = sheet.getCell(rowNum, c);
    cell.border = THIN_BORDER;
    cell.alignment = { wrapText: true, vertical: "top" };
  }
  sheet.getRow(rowNum).height = 15;
}

function writeDataRow(sheet: Worksheet, rowNum: number, values: CellValue[]) {
  values.forEach((v, i) => {
    const cell = sheet.getCell(rowNum, i + 1);
    cell.value = v ?? "";
    cell.border = THIN_BORDER;
    cell.alignment = { wrapText: true, vertical: "top" };
  });
  sheet.getRow(rowNum).height = 15;
}

// Escribe una tabla (subtítulo opcional + encabezado + filas). Retorna la siguiente fila libre.
function writeTable<T>(
  sheet: Worksheet,
  row: number,
  headers: string[],
  items: T[],
  toRow: (item: T) => CellValue[],
  subtitulo?: string,
) {
  if (subtitulo) { writeSubTitle(sheet, row, subtitulo); row++; }
  writeTableHeader(sheet, row, headers); row++;
  if (!items.length) { writeEmptyDataRow(sheet, row, headers.length); row++; }
  else for (const item of items) { writeDataRow(sheet, row, toRow(item)); row++; }
  return row;
}

// tipo_academico del académico para un programa ('MAGISTER' | 'DOCTORADO')
async function getContratoParaPrograma(usuarioId: number, programa: "MAGISTER" | "DOCTORADO") {
  const programas = await getProgramasDeUsuario(usuarioId);
  return programas.find((p) => p.programa?.toUpperCase() === programa)?.tipo_academico ?? null;
}

// ── Secciones ──────────────────────────────────────────────────────────────

function buildBaseSheet(sheet: Worksheet, perfil: Perfil, contrato: string | null, anos: number) {
  const { usuario, grado_academico, titulaciones } = perfil;

  sheet.columns = [
    { width: 62.5 }, { width: 25 }, { width: 20 },
    { width: 35 }, { width: 30 }, { width: 20 },
    { width: 20 }, { width: 40 },
  ];

  const a1 = sheet.getCell("A1");
  a1.value = `Ficha académica de los últimos ${anos} años`;
  a1.font = { bold: true, size: 12 };
  a1.fill = GRAY_FILL;
  a1.alignment = { wrapText: true, vertical: "middle" };
  for (let c = 2; c <= 8; c++) sheet.getCell(1, c).fill = GRAY_FILL;
  sheet.getRow(1).height = 20;

  writeSectionTitle(sheet, 3, "1. Ficha académica por cada uno de los integrantes del cuerpo académico (utilizar únicamente este formato) [1]");

  const infoRows: [string, string][] = [
    ["Nombre del académico o académica",
      `${usuario.primer_nombre} ${usuario.segundo_nombre || ""} ${usuario.primer_apellido} ${usuario.segundo_apellido || ""}`.trim()],
    ["Tipo de vínculo (claustro o colaborador/a)", contrato || "No definido"],
    ["Título, institución, año de titulación y país",
      titulaciones?.length
        ? titulaciones.map((t) => `${t.titulo} - ${t.institucion_titulacion || ""} (${t.ano_titulacion || ""}) - ${t.pais_titulacion || ""}`).join(" | ")
        : ""],
    ["Grado académico máximo (especificar área disciplinar), institución, año de graduación y país [2]",
      grado_academico
        ? `${grado_academico.nombre_grado} - ${grado_academico.institucion_grado || ""} (${grado_academico.ano_grado || ""}) - ${grado_academico.pais_grado || ""}`
        : ""],
    ["Línea(s) de investigación", usuario.lineas_investigacion || ""],
  ];

  infoRows.forEach(([label, value], i) => {
    const r = 5 + i;
    const lc = sheet.getCell(r, 1);
    lc.value = label; lc.fill = GRAY_FILL; lc.border = THIN_BORDER;
    lc.alignment = { wrapText: true, vertical: "middle" };
    const vc = sheet.getCell(r, 2);
    vc.value = value; vc.border = THIN_BORDER;
    vc.alignment = { wrapText: true, vertical: "middle" };
    sheet.getRow(r).height = i === 3 ? 30 : 15;
  });

  return 11;
}

function addTesisSection(sheet: Worksheet, data: FichaBase, row: number, anos: number) {
  const tesisMagister = data.tesis.filter((t) => t.nivel_programa === "MAGISTER");
  const tesisDoctorado = data.tesis.filter((t) => t.nivel_programa === "DOCTORADO");
  const hMag = ["Autor", "Año", "Título de la Tesis", "Nombre del programa", "Institución", "Link de acceso o medio de verificación electrónico"];
  const hDoc = [...hMag.slice(0, 5), "¿La tesis fue dirigida en el mismo programa? Si/No", hMag[5]];

  type T = FichaBase["tesis"][number];
  const filaMag = (t: T) => [t.autor, t.ano, t.titulo_tesis, t.nombre_programa, t.institucion, t.link_verificacion];
  const filaDoc = (t: T) => [t.autor, t.ano, t.titulo_tesis, t.nombre_programa, t.institucion, t.tesis_dirigida, t.link_verificacion];

  writeSectionTitle(sheet, row, `2. Tesis de magíster dirigidas en los últimos ${anos} años (finalizadas)`); row++;
  row = writeTable(sheet, row, hMag, tesisMagister.filter((t) => t.rol_guia === "GUIA"), filaMag, "2.1 Como guía de tesis");
  row = writeTable(sheet, row, hMag, tesisMagister.filter((t) => t.rol_guia === "CO_GUIA"), filaMag, "2.2 Como co-guía de tesis");

  writeSectionTitle(sheet, row, `3. Tesis de doctorado dirigidas en los últimos ${anos} años (finalizadas)`); row++;
  row = writeTable(sheet, row, hDoc, tesisDoctorado.filter((t) => t.rol_guia === "GUIA"), filaDoc, "3.1 Como guía de tesis");
  row = writeTable(sheet, row, hDoc, tesisDoctorado.filter((t) => t.rol_guia === "CO_GUIA"), filaDoc, "3.2 Como co-guía de tesis");

  return row;
}

function addPublicacionesSection(sheet: Worksheet, data: FichaBase, row: number, anos: number) {
  type Pub = FichaBase["publicaciones"][number];
  const hPub = ["Autor(es)", "Autor/a principal", "Año", "Título del artículo", "Nombre revista", "Estado", "ISSN", "Link de acceso o medio de verificación electrónico"];
  const filaPub = (p: Pub) => [p.autores, p.autor_principal, p.ano, p.titulo_articulo, p.nombre_revista, p.estado, p.ISSN, p.link_verificacion];

  writeSectionTitle(sheet, row, `4. Listado de publicaciones en los últimos ${anos} años. En caso de publicaciones con más de un autor, indicar el autor/a principal [3]`); row++;

  const categorias: { titulo: string; filtro: string[] }[] = [
    { titulo: "4.1 Publicaciones indexadas WoS", filtro: ["WoS"] },
    { titulo: "4.2 Publicaciones indexadas SCOPUS", filtro: ["SCOPUS"] },
    { titulo: "4.3 Publicaciones indexadas SCIELO", filtro: ["SCIELO"] },
    { titulo: "4.4. Otras publicaciones indexadas (identificar tipo de indexación: LATINDEX u otra)", filtro: ["LATINDEX", "ERIH"] },
  ];
  for (const cat of categorias) {
    const pubs = data.publicaciones.filter((p) => cat.filtro.includes(p.categoria ?? ""));
    row = writeTable(sheet, row, hPub, pubs, filaPub, cat.titulo);
  }

  row = writeTable(
    sheet, row,
    ["Autor(es)", "Autor/a principal", "Año", "Nombre libro", "Lugar", "Editorial", "Estado", "Link de acceso o medio de verificación electrónico"],
    data.libros,
    (l) => [l.autores, l.autor_principal, l.ano, l.nombre_libro, l.lugar, l.editorial, l.estado, l.link_verificacion],
    "4.5 Publicaciones no indexadas LIBRO",
  );

  row = writeTable(
    sheet, row,
    ["Autor(es)", "Autor/a principal", "Año", "Nombre capítulo", "Nombre libro", "Lugar", "Editorial", "Estado", "Link de acceso o medio de verificación electrónico"],
    data.capitulos,
    (c) => [c.autores, c.autor_principal, c.ano, c.nombre_capitulo, c.nombre_libro, c.lugar, c.editorial, c.estado, c.link_verificacion],
    "4.6 Publicaciones no indexadas CAPÍTULOS DE LIBRO",
  );

  const indexadas = ["WoS", "SCOPUS", "SCIELO", "LATINDEX", "ERIH"];
  row = writeTable(
    sheet, row, hPub,
    data.publicaciones.filter((p) => !indexadas.includes(p.categoria ?? "")),
    filaPub,
    "4.7. Otras publicaciones no indexadas (identificar tipo, revistas con referato u otro)",
  );

  row = writeTable(
    sheet, row,
    ["Inventor(es)", "Nombre patente", "Fecha de solicitud", "Fecha de publicación", "N° de registro", "Estado", "Link de acceso o medio de verificación electrónico"],
    data.patentes,
    (p) => [p.inventores, p.nombre_patente, p.fecha_solicitud, p.fecha_publicacion, p.num_registro, p.estado, p.link_verificacion],
    "4.8 Patentes",
  );

  writeSectionTitle(sheet, row, `5. Listado de proyectos de investigación, últimos ${anos} años`); row++;
  row = writeTable(
    sheet, row,
    ["Título", "Fuente de financiamiento", "Año de adjudicación", "Período de ejecución", "Rol en el proyecto: investigador responsable/director, co-investigador, etc.", "Link de acceso o medio de verificación electrónico"],
    data.investigaciones,
    (inv) => [inv.titulo, inv.fuente_financiamiento, inv.ano_adjudicacion, inv.periodo_ejecucion, inv.rol_proyecto, inv.link_verificacion],
  );

  return row;
}

function addIntervencionesSection(sheet: Worksheet, data: FichaMagister, row: number) {
  writeSectionTitle(sheet, row, "6. Listado de proyectos de intervención, innovación y/o desarrollo tecnológico, últimos 10 años"); row++;
  return writeTable(
    sheet, row,
    ["Título", "Fuente de financiamiento", "Año de adjudicación", "Período de ejecución", "Rol en el proyecto", "Link de acceso o medio de verificación electrónico"],
    data.intervenciones,
    (i) => [i.titulo, i.fuente_financiamiento, i.ano_adjudicacion, i.periodo_ejecucion, i.rol_proyecto, i.link_verificacion],
  );
}

function addConsultoriasSection(sheet: Worksheet, data: FichaMagister, row: number) {
  writeSectionTitle(sheet, row, "7. Listado de consultorías y/o asistencias técnicas, en calidad de responsable, últimos 10 años"); row++;
  return writeTable(
    sheet, row,
    ["Título", "Institución contratante", "Año de adjudicación", "Período de ejecución", "Objetivo", "Link de acceso o medio de verificación electrónico"],
    data.consultorias,
    (c) => [c.titulo, c.institucion_contratante, c.ano_adjudicacion, c.periodo_ejecucion, c.objetivo, c.link_verificacion],
  );
}

function addNotas(sheet: Worksheet, row: number) {
  writeSectionTitle(sheet, row, "Notas"); row++;
  const notas = [
    "[1] No es obligatorio incluir fichas de académicos visitantes.",
    "[2] Si se estima necesario, indicar todos los grados académicos obtenidos o equivalentes.",
    "[3] Para efectos de contabilizar la productividad académica de mujeres en claustros, se tendrá en consideración los períodos de licencia por descanso de maternidad (pre y post-natal), adopción o tuición legal según lo detallado en Resolución Exenta DJ N°233-4 del 13 de enero de 2021.",
  ];
  for (const nota of notas) {
    const cell = sheet.getCell(row, 1);
    cell.value = nota;
    cell.fill = GRAY_FILL;
    cell.alignment = { wrapText: false, vertical: "top" };
    for (let c = 2; c <= 8; c++) sheet.getCell(row, c).fill = GRAY_FILL;
    sheet.getRow(row).height = 15;
    row++;
  }
}

// ── Workbooks ──────────────────────────────────────────────────────────────

export async function buildFichaExcel(usuarioId: number) {
  const [data, perfil, contrato] = await Promise.all([
    getFichaByUsuario(usuarioId),
    getAcademicoFullProfile(usuarioId),
    getContratoParaPrograma(usuarioId, "DOCTORADO"),
  ]);
  if (!perfil) throw notFound("Académico no encontrado");

  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet("Ficha Académica");
  let row = buildBaseSheet(sheet, perfil, contrato, 5);
  row = addTesisSection(sheet, data, row, 5);
  row = addPublicacionesSection(sheet, data, row, 5);
  addNotas(sheet, row);
  return wb;
}

export async function buildFichaMagisterExcel(usuarioId: number) {
  const [data, perfil, contrato] = await Promise.all([
    getFichaByUsuarioMagister(usuarioId),
    getAcademicoFullProfile(usuarioId),
    getContratoParaPrograma(usuarioId, "MAGISTER"),
  ]);
  if (!perfil) throw notFound("Académico no encontrado");

  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet("Ficha Académica");
  let row = buildBaseSheet(sheet, perfil, contrato, 10);
  row = addTesisSection(sheet, data, row, 10);
  row = addPublicacionesSection(sheet, data, row, 10);
  row = addIntervencionesSection(sheet, data, row);
  row = addConsultoriasSection(sheet, data, row);
  addNotas(sheet, row);
  return wb;
}
