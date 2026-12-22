import { CAMPOS_NOMBRE, nombreCompleto } from "@/shared/utils/perfil.js";

export function PerfilHeader({ usuario, editando, guardando, onEditar, onCancelar }) {
  return (
    <div className="perfil-header perfil-header--usuario">
      <span className="perfil-avatar" aria-hidden="true">
        <i className="bi bi-person-fill" />
      </span>
      <h1 className="perfil-title">{nombreCompleto(usuario)}</h1>

      <div className="perfil-actions">
        {editando ? (
          <>
            <button key="guardar" type="submit" className="btn-primary" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar"}
            </button>
            <button type="button" className="btn-primary" onClick={onCancelar} disabled={guardando}>
              Cancelar
            </button>
          </>
        ) : (
          <button key="editar" type="button" className="btn-primary" onClick={onEditar}>
            Editar Perfil
          </button>
        )}
      </div>
    </div>
  );
}

export function Seccion({ titulo, children }) {
  return (
    <section className="perfil-card">
      <h2>{titulo}</h2>
      <dl className="perfil-datos">{children}</dl>
    </section>
  );
}

export function Dato({ icono, categoria, children }) {
  return (
    <div className="perfil-dato">
      <dt>
        <i className={`bi ${icono}`} aria-hidden="true" />
        {categoria}
      </dt>
      <dd>{children || <span className="perfil-dato__vacio">Sin registrar</span>}</dd>
    </div>
  );
}

// RUT, nombre, correos y teléfono. Sin `form` muestra los datos; con `form`, los campos.
export function DatosPersonales({ perfil, form, onChange }) {
  const { usuario, correos } = perfil;
  const setCorreos = (lista) => onChange({ correos: lista.length ? lista : [""] });

  return (
    <>
      <Dato icono="bi-person-vcard" categoria="Cédula de Identidad">{usuario.rut}</Dato>

      <Dato icono="bi-person-circle" categoria="Nombre Completo">
        {form ? (
          <div className="perfil-dato__campos">
            {CAMPOS_NOMBRE.map((c) => (
              <label key={c.name}>
                {c.label}{c.required && "*"}
                <input
                  value={form[c.name]}
                  onChange={(e) => onChange({ [c.name]: e.target.value })}
                  required={c.required}
                  maxLength={100}
                />
              </label>
            ))}
          </div>
        ) : nombreCompleto(usuario)}
      </Dato>

      <Dato icono="bi-envelope" categoria="Correo Electrónico">
        {form ? (
          <div className="perfil-dato__correos">
            {form.correos.map((mail, i) => (
              <div key={i} className="perfil-dato__correo">
                <input
                  type="email"
                  aria-label={`Correo ${i + 1}`}
                  value={mail}
                  placeholder="correo@ejemplo.cl"
                  maxLength={150}
                  onChange={(e) => setCorreos(form.correos.map((m, j) => (j === i ? e.target.value : m)))}
                />
                <button
                  type="button"
                  className="btn-danger-soft"
                  aria-label={`Eliminar correo ${i + 1}`}
                  onClick={() => setCorreos(form.correos.filter((_, j) => j !== i))}
                >
                  <i className="bi bi-trash" />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn btn-sm btn-outline-light"
              onClick={() => setCorreos([...form.correos, ""])}
            >
              <i className="bi bi-plus-lg" /> Agregar correo
            </button>
          </div>
        ) : correos.length > 0 && (
          <div className="perfil-dato__lista">
            {correos.map((c) => <span key={c.mail}>{c.mail}</span>)}
          </div>
        )}
      </Dato>

      <Dato icono="bi-telephone" categoria="Teléfono de Contacto">
        {form ? (
          <input
            type="tel"
            aria-label="Teléfono de contacto"
            value={form.telefono}
            onChange={(e) => onChange({ telefono: e.target.value })}
            maxLength={20}
          />
        ) : usuario.telefono}
      </Dato>
    </>
  );
}
