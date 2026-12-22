import Toast from "@/shared/components/ui/feedback/Toast.jsx";
import { Dato, DatosPersonales, PerfilHeader, Seccion } from "@/shared/components/perfil/PerfilUsuario.jsx";
import { getSession } from "@/core/auth/session.js";
import { usePerfil } from "@/shared/hooks/usePerfil.js";
import { getPerfilAcademico, updatePerfilAcademico } from "@/features/academico/services/perfil.service.js";
import { personalAFormulario } from "@/shared/utils/perfil.js";

const CONTRATOS = [
  { programa: "MAGISTER", categoria: "Magíster", icono: "bi-journal-bookmark" },
  { programa: "DOCTORADO", categoria: "Doctorado", icono: "bi-award" },
];

const CAMPOS_GRADO = [
  { name: "nombre_grado", label: "Nombre del grado", principal: true, maxLength: 100 },
  { name: "institucion_grado", label: "Institución", maxLength: 200 },
  { name: "pais_grado", label: "País", maxLength: 100 },
  { name: "ano_grado", label: "Año", ano: true },
];

const CAMPOS_TITULACION = [
  { name: "titulo", label: "Nombre del título", principal: true, maxLength: 200 },
  { name: "institucion_titulacion", label: "Institución", maxLength: 200 },
  { name: "pais_titulacion", label: "País", maxLength: 100 },
  { name: "ano_titulacion", label: "Año", ano: true },
];

// Rango que acepta el tipo YEAR de MySQL
const ANO = { type: "number", min: 1901, max: 2155 };

const valores = (campos, datos) =>
  Object.fromEntries(campos.map((c) => [c.name, datos?.[c.name] ?? ""]));

const cargar = () => getPerfilAcademico(getSession()?.usuario_id);
const guardar = (data) => updatePerfilAcademico(getSession()?.usuario_id, data);

const aFormulario = (perfil) => ({
  ...personalAFormulario(perfil),
  ano_ingreso: perfil.usuario.ano_ingreso ?? "",
  lineas_investigacion: perfil.usuario.lineas_investigacion || "",
  grado_academico: valores(CAMPOS_GRADO, perfil.grado_academico),
  titulaciones: perfil.titulaciones.map((t) => valores(CAMPOS_TITULACION, t)),
});

function Estudio({ campos, datos }) {
  const [principal, ...resto] = campos;
  return (
    <div>
      {datos[principal.name]}
      <div className="perfil-dato__detalle">
        {resto.map((c) => datos[c.name]).filter(Boolean).join(" · ")}
      </div>
    </div>
  );
}

function CamposEstudio({ campos, datos, onChange, obligatorio }) {
  return (
    <div className="perfil-dato__campos">
      {campos.map((c) => {
        const required = Boolean(c.principal && obligatorio);
        return (
          <label key={c.name}>
            {c.label}{required && "*"}
            <input
              {...(c.ano ? ANO : { maxLength: c.maxLength })}
              value={datos[c.name]}
              required={required}
              onChange={(e) => onChange({ ...datos, [c.name]: e.target.value })}
            />
          </label>
        );
      })}
    </div>
  );
}

export default function PerfilAcademico() {
  const { perfil, form, loading, onSubmit, onChange, header, toast } = usePerfil({ cargar, guardar, aFormulario });

  if (loading) return <p>Cargando...</p>;
  if (!perfil) return <><Toast {...toast} /><p>No se encontró perfil</p></>;

  const { usuario, grado_academico: grado, titulaciones } = perfil;
  const setTitulaciones = (lista) => onChange({ titulaciones: lista });

  return (
    <form className="perfil-wrapper perfil-usuario" onSubmit={onSubmit}>
      <Toast {...toast} />
      <PerfilHeader usuario={usuario} {...header} />

      <Seccion titulo="Información Personal">
        <DatosPersonales perfil={perfil} form={form} onChange={onChange} />
      </Seccion>

      <Seccion titulo="Información Laboral">
        {CONTRATOS.map((c) => (
          <Dato key={c.programa} icono={c.icono} categoria={c.categoria}>
            {usuario.programas.find((p) => p.programa === c.programa)?.tipo_academico
              ?? <span className="perfil-dato__vacio">Sin asignar</span>}
          </Dato>
        ))}

        <Dato icono="bi-calendar-event" categoria="Año de Ingreso">
          {form ? (
            <input
              {...ANO}
              aria-label="Año de ingreso al programa"
              value={form.ano_ingreso}
              onChange={(e) => onChange({ ano_ingreso: e.target.value })}
            />
          ) : usuario.ano_ingreso}
        </Dato>

        <Dato icono="bi-search" categoria="Líneas de Investigación">
          {form ? (
            <textarea
              rows={3}
              aria-label="Líneas de investigación"
              value={form.lineas_investigacion}
              onChange={(e) => onChange({ lineas_investigacion: e.target.value })}
            />
          ) : usuario.lineas_investigacion}
        </Dato>
      </Seccion>

      <Seccion titulo="Información Académica">
        <Dato icono="bi-mortarboard" categoria="Grado Académico">
          {form ? (
            <CamposEstudio
              campos={CAMPOS_GRADO}
              datos={form.grado_academico}
              onChange={(grado_academico) => onChange({ grado_academico })}
              obligatorio={grado || Object.values(form.grado_academico).some(Boolean)}
            />
          ) : grado && <Estudio campos={CAMPOS_GRADO} datos={grado} />}
        </Dato>

        <Dato icono="bi-patch-check" categoria="Titulaciones">
          {form ? (
            <div className="perfil-estudios">
              {form.titulaciones.map((t, i) => (
                <div key={i} className="perfil-estudios__item">
                  <CamposEstudio
                    campos={CAMPOS_TITULACION}
                    datos={t}
                    onChange={(nueva) => setTitulaciones(form.titulaciones.map((x, j) => (j === i ? nueva : x)))}
                    obligatorio
                  />
                  <button
                    type="button"
                    className="btn-danger-soft"
                    aria-label={`Eliminar titulación ${i + 1}`}
                    onClick={() => setTitulaciones(form.titulaciones.filter((_, j) => j !== i))}
                  >
                    <i className="bi bi-trash" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="btn btn-sm btn-outline-light"
                onClick={() => setTitulaciones([...form.titulaciones, valores(CAMPOS_TITULACION)])}
              >
                <i className="bi bi-plus-lg" /> Agregar titulación
              </button>
            </div>
          ) : titulaciones.length > 0 && (
            <div className="perfil-estudios">
              {titulaciones.map((t, i) => <Estudio key={i} campos={CAMPOS_TITULACION} datos={t} />)}
            </div>
          )}
        </Dato>
      </Seccion>
    </form>
  );
}
