import { useEffect, useState } from "react";
import { evaluarClave } from "@/shared/utils/passwordPolicy.js";
import { cambiarClave } from "@/shared/services/cuenta.service.js";

const VACIO = { actual: "", nueva: "", confirmacion: "" };

function CampoClave({ id, label, value, onChange, placeholder, autoComplete, invalido }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label fw-semibold">{label}*</label>
      <div className="input-group">
        <input
          id={id}
          type={visible ? "text" : "password"}
          className={`form-control input-dark ${invalido ? "is-invalid" : ""}`}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
        />
        <button
          type="button"
          className="input-group-text"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ocultar clave" : "Mostrar clave"}
          style={{ background: "transparent", border: "1px solid var(--border)", borderLeft: "none", color: "var(--muted)" }}
        >
          <i className={`bi ${visible ? "bi-eye" : "bi-eye-slash"}`} />
        </button>
      </div>
    </div>
  );
}

export default function ModalCambiarClave({ show, onClose, onSuccess }) {
  const [form, setForm] = useState(VACIO);
  const [mostrarReglas, setMostrarReglas] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!show) return;
    const onKey = (e) => { if (e.key === "Escape" && !guardando) cerrar(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  if (!show) return null;

  const reglas = evaluarClave(form);
  const todoOk = form.actual !== "" && reglas.every((r) => r.ok === true);

  const set = (campo) => (e) => { setForm((f) => ({ ...f, [campo]: e.target.value })); setError(""); };

  function cerrar() {
    setForm(VACIO);
    setMostrarReglas(false);
    setError("");
    onClose();
  }

  async function enviar(e) {
    e.preventDefault();
    if (!todoOk || guardando) return;
    setGuardando(true);
    try {
      await cambiarClave(form);
      cerrar();
      onSuccess?.("Contraseña actualizada. Se cerraron tus sesiones en otros dispositivos.");
    } catch (err) {
      setError(err.message || "No se pudo cambiar la clave");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <>
      <div
        className="modal fade show"
        style={{ display: "block" }}
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-cambiar-clave"
        onMouseDown={(e) => { if (e.target === e.currentTarget && !guardando) cerrar(); }}
      >
        <div className={`modal-dialog modal-dialog-centered modal-cambiar-clave ${mostrarReglas ? "con-reglas" : ""}`}>
          <div
            className="modal-content"
            style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 16, color: "var(--text)" }}
          >
            <form onSubmit={enviar} noValidate>
              <div className="modal-body modal-cambiar-clave__body">
                <h5 id="titulo-cambiar-clave" className="text-center fw-bold mb-4 pb-1">Cambia tu clave del Postgrado de Historia</h5>

                <div className="row gx-5 gy-4">
                  <div className={`d-flex flex-column ${mostrarReglas ? "col-12 col-md-6" : "col-12"}`}>
                    <CampoClave
                      id="clave-actual" label="Antigua clave" placeholder="Antigua clave"
                      value={form.actual} onChange={set("actual")} autoComplete="current-password"
                      invalido={error && /actual/i.test(error)}
                    />
                    <CampoClave
                      id="clave-nueva" label="Nueva clave" placeholder="Nueva clave"
                      value={form.nueva} onChange={set("nueva")} autoComplete="new-password"
                    />

                    <div className="form-check form-switch switch-sistema mb-3">
                      <input
                        id="mostrar-validaciones"
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        checked={mostrarReglas}
                        onChange={(e) => setMostrarReglas(e.target.checked)}
                      />
                      <label className="form-check-label" htmlFor="mostrar-validaciones">Mostrar validaciones</label>
                    </div>

                    <CampoClave
                      id="clave-confirmacion" label="Repita clave" placeholder="Repita clave"
                      value={form.confirmacion} onChange={set("confirmacion")} autoComplete="new-password"
                    />
                    {error && (
                      <div className="alert alert-danger py-2 mt-1 mb-0" role="alert">
                        <i className="bi bi-exclamation-triangle me-2" />{error}
                      </div>
                    )}
                    <div className="d-flex justify-content-end gap-2 mt-2">
                      <button type="button" className="btn btn-link text-decoration-none" onClick={cerrar} disabled={guardando}>
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={!todoOk || guardando}
                        title={!todoOk ? "Completa los campos y cumple todas las validaciones" : undefined}
                      >
                        {guardando ? "Cambiando..." : "Cambiar clave"}
                      </button>
                    </div>
                  </div>

                  {mostrarReglas && (
                    <div className="col-12 col-md-6 clave-reglas-wrap">
                      <ul className="list-unstyled mb-0 clave-reglas" aria-live="polite">
                        {reglas.map((r) => (
                          <li key={r.id} className={r.ok === null ? "pendiente" : r.ok ? "ok" : "error"}>
                            <i
                              className={`bi ${r.ok === null ? "bi-circle" : r.ok ? "bi-check-circle-fill" : "bi-x-circle-fill"}`}
                              aria-hidden="true"
                            />
                            <span>{r.mensaje}</span>
                            <span className="visually-hidden">
                              {r.ok === null ? "(pendiente)" : r.ok ? "(cumple)" : "(no cumple)"}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>


              </div>
            </form>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
}
