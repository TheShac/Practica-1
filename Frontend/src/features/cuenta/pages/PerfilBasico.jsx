import { useEffect, useState } from "react";
import Toast from "@/shared/components/ui/feedback/Toast.jsx";
import { updateStoredUser } from "@/core/auth/session.js";
import { getMiPerfil, updateMiPerfil } from "@/shared/services/cuenta.service.js";

const CAMPOS_NOMBRE = [
  { name: "primer_nombre", label: "Primer nombre", required: true },
  { name: "segundo_nombre", label: "Segundo nombre" },
  { name: "primer_apellido", label: "Primer apellido", required: true },
  { name: "segundo_apellido", label: "Segundo apellido" },
];

function aFormulario({ usuario, correos }) {
  return {
    primer_nombre: usuario.primer_nombre || "",
    segundo_nombre: usuario.segundo_nombre || "",
    primer_apellido: usuario.primer_apellido || "",
    segundo_apellido: usuario.segundo_apellido || "",
    telefono: usuario.telefono || "",
    correos: correos.length ? correos.map((c) => c.mail) : [""],
  };
}

const nombreCompleto = (u) =>
  CAMPOS_NOMBRE.map((c) => u[c.name]).filter(Boolean).join(" ");

function Dato({ icono, categoria, children }) {
  return (
    <div className="perfil-dato">
      <dt>
        <i className={`bi ${icono}`} aria-hidden="true" />
        {categoria}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}

const SinRegistrar = () => <span className="perfil-dato__vacio">Sin registrar</span>;

export default function PerfilBasico() {
  const [perfil, setPerfil] = useState(null);
  const [form, setForm] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const editando = form !== null;

  useEffect(() => {
    getMiPerfil()
      .then(setPerfil)
      .catch((err) => setToast({ show: true, message: err.message, type: "error" }))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const setCorreos = (correos) => setForm({ ...form, correos: correos.length ? correos : [""] });

  const handleGuardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      const data = await updateMiPerfil({ ...form, correos: form.correos.map((mail) => ({ mail })) });
      setPerfil(data);
      setForm(null);
      updateStoredUser({ nombre: `${data.usuario.primer_nombre} ${data.usuario.primer_apellido}` });
      setToast({ show: true, message: "Perfil actualizado", type: "success" });
    } catch (err) {
      setToast({ show: true, message: err.message, type: "error" });
    } finally {
      setGuardando(false);
    }
  };

  const aviso = (
    <Toast
      show={toast.show}
      message={toast.message}
      type={toast.type}
      onClose={() => setToast((t) => ({ ...t, show: false }))}
    />
  );

  if (loading) return <p>Cargando...</p>;
  if (!perfil) return <>{aviso}<p>No se encontró perfil</p></>;

  const { usuario, correos } = perfil;

  return (
    <form className="perfil-wrapper" onSubmit={handleGuardar} noValidate>
      {aviso}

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
              <button type="button" className="btn-primary" onClick={() => setForm(null)} disabled={guardando}>
                Cancelar
              </button>
            </>
          ) : (
            <button key="editar" type="button" className="btn-primary" onClick={() => setForm(aFormulario(perfil))}>
              Editar Perfil
            </button>
          )}
        </div>
      </div>

      <section className="perfil-card">
        <h2>Información Laboral</h2>

        <dl className="perfil-datos">
          <Dato icono="bi-person-vcard" categoria="Cédula de Identidad">{usuario.rut}</Dato>

          <Dato icono="bi-person-circle" categoria="Nombre Completo">
            {editando ? (
              <div className="perfil-dato__nombres">
                {CAMPOS_NOMBRE.map((c) => (
                  <label key={c.name}>
                    {c.label}{c.required && "*"}
                    <input name={c.name} value={form[c.name]} onChange={handleChange} maxLength={100} />
                  </label>
                ))}
              </div>
            ) : nombreCompleto(usuario)}
          </Dato>

          <Dato icono="bi-envelope" categoria="Correo Electrónico">
            {editando ? (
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
            ) : correos.length ? (
              <div className="perfil-dato__lista">
                {correos.map((c) => <span key={c.mail_id}>{c.mail}</span>)}
              </div>
            ) : <SinRegistrar />}
          </Dato>

          <Dato icono="bi-telephone" categoria="Teléfono">
            {editando ? (
              <input
                type="tel"
                name="telefono"
                aria-label="Teléfono"
                value={form.telefono}
                onChange={handleChange}
                maxLength={20}
              />
            ) : usuario.telefono || <SinRegistrar />}
          </Dato>
        </dl>
      </section>
    </form>
  );
}
