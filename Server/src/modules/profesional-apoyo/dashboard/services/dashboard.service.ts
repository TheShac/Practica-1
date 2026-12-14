import { sql, type SQL } from "drizzle-orm";
import { db } from "#src/config/db.js";

// Programas y tipo de vínculo del académico, ej: "DOCTORADO - Claustro, MAGISTER - Colaborador"
const programasSubquery = sql.raw(`
  (SELECT GROUP_CONCAT(CONCAT(p.nombre, ' - ', ra.tipo_academico) ORDER BY p.nombre SEPARATOR ', ')
   FROM usuario_programa up
   JOIN programa p       ON p.programa_id = up.programa_id
   JOIN rol_academico ra ON ra.rolaca_id  = up.rolaca_id
   WHERE up.usuario_id = u.usuario_id)
`);

// Tablas de producción científica que aparecen en el feed: [tabla, etiqueta]
const MODULOS: [string, string][] = [
  ["publicaciones", "Publicaciones"],
  ["libro", "Libros"],
  ["cap_libro", "Capítulos de Libro"],
  ["investigacion", "Investigación"],
  ["tesis", "Tesis"],
  ["patente", "Patentes"],
  ["proyectos_intervencion", "Proyectos de Intervención"],
  ["consultorias", "Consultorías"],
];

function selectModulo(tabla: string, etiqueta: string): SQL {
  return sql`
    SELECT u.usuario_id,
      CONCAT(u.primer_nombre, ' ', u.primer_apellido) AS nombre_academico,
      ${programasSubquery} AS tipo_contrato,
      ${etiqueta} AS modulo,
      GREATEST(x.created_at, x.updated_at) AS fecha,
      IF(x.updated_at > x.created_at, 'Actualizado', 'Creado') AS accion
    FROM ${sql.identifier(tabla)} x
    JOIN usuario u ON u.usuario_id = x.usuario_id
    WHERE u.rol_id = 3`;
}

export async function getUltimasActualizaciones(limit = 10) {
  const union = sql.join(
    MODULOS.map(([tabla, etiqueta]) => selectModulo(tabla, etiqueta)),
    sql` UNION ALL `,
  );
  const [rows] = await db.execute(sql`
    SELECT * FROM (${union}) AS actividad
    ORDER BY fecha DESC
    LIMIT ${limit}
  `);
  return rows;
}
