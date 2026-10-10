import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";

import { loginRequest, googleLoginUrl } from "@/core/auth/auth.service.js";
import { touchActivity } from "@/core/auth/session.js";
import { formatRut, looksLikeEmail } from "@/shared/utils/rut.js";

import logoElearn from "@/assets/logo_elearn.jpeg";
import logoUtamed from "@/assets/logo_utamed.png";

export default function Login() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [rut, setRut] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [aviso, setAviso] = useState("");

  useEffect(() => {
    const googleError = searchParams.get("error");
    const resetOk = searchParams.get("reset");
    const idle = searchParams.get("idle");
    const expired = searchParams.get("expired");

    if (googleError) {
      setError(
        googleError === "google"
          ? "No se pudo iniciar sesión con Google."
          : decodeURIComponent(googleError)
      );
    }
    if (resetOk === "ok") {
      setAviso("Tu contraseña se actualizó correctamente. Ya puedes iniciar sesión.");
    }
    if (idle === "1") {
      setAviso("Tu sesión se cerró por inactividad. Inicia sesión nuevamente.");
    } else if (expired === "1") {
      setAviso("Tu sesión expiró. Inicia sesión nuevamente.");
    }
    if (googleError || resetOk || idle || expired) {
      searchParams.delete("error");
      searchParams.delete("reset");
      searchParams.delete("idle");
      searchParams.delete("expired");
      setSearchParams(searchParams, { replace: true });
    }
  }, []);

  const redirectByRole = (rol) => {
    if (rol === "Admin") return navigate("/admin/dashboard");
    if (rol === "Secretaria") return navigate("/secretaria/dashboard");
    return navigate("/academico/dashboard");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { token, user } = await loginRequest({ rut, password });

      localStorage.setItem("token", token);
      touchActivity();
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("role", user.rol?.toLowerCase() || "");

      redirectByRole(user.rol);
    } catch (err) {
      if (err?.response?.status === 401) {
        setError("Rut o contraseña incorrectos.");
      } else {
        setError("No se pudo iniciar sesión. Intente nuevamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = googleLoginUrl();
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center px-3"
      style={{ background: "var(--bg)" }}
    >
      <div
        className="w-100"
        style={{
          maxWidth: 1050,
          background: "var(--card)",
          border: "1px solid var(--border)",
          borderRadius: 18,
          overflow: "hidden",
        }}
      >
        <div className="row g-0">
          {/* IZQUIERDA */}
          <div className="col-12 col-lg-6 p-4 p-lg-5">
            <div className="d-flex align-items-center gap-3 mb-4">
              <img
                src="/logo_UTA.png"
                alt="UTA"
                style={{ width: 54, height: 54, objectFit: "contain" }}
              />

              <div>
                <div className="fw-bold" style={{ color: "#daa136", fontSize: 18 }}>
                  Postgrado de Historia
                </div>
                <div style={{ color: "var(--muted)" }}>Ingreso</div>
              </div>
            </div>

            {aviso && (
              <div
                className="alert py-2"
                style={{
                  background: "rgba(218,161,54,.12)",
                  border: "1px solid rgba(218,161,54,.35)",
                  color: "#fff",
                  borderRadius: 12,
                }}
              >
                <i className="bi bi-check-circle me-2" />
                {aviso}
              </div>
            )}

            {error && (
              <div
                className="alert py-2"
                style={{
                  background: "rgba(220,53,69,.12)",
                  border: "1px solid rgba(220,53,69,.35)",
                  color: "#fff",
                  borderRadius: 12,
                }}
              >
                <i className="bi bi-exclamation-triangle me-2" />
                {error}
              </div>
            )}

            <form onSubmit={handleLogin}>
              <div className="mb-3">
                <label className="form-label" style={{ color: "var(--muted)" }}>
                  Rut*
                </label>
                <input
                  className="form-control input-dark"
                  placeholder="12.345.678-9"
                  value={rut}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (error) setError(""); 

                    if (looksLikeEmail(raw)) {
                      setRut(raw);
                      return;
                    }
                    setRut(formatRut(raw));
                  }}
                  onBlur={() => {
                    if (!looksLikeEmail(rut)) {
                      setRut(formatRut(rut));
                    }
                  }}
                  autoComplete="username"
                />
              </div>

              <div className="mb-2">
                <label className="form-label" style={{ color: "var(--muted)" }}>
                  Clave*
                </label>

                <div className="input-group">
                  <input
                    type={showPass ? "text" : "password"}
                    className="form-control input-dark"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => {
                      if (error) setError("");
                      setPassword(e.target.value);
                    }}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="input-group-text input-dark"
                    onClick={() => setShowPass((v) => !v)}
                    style={{
                      cursor: "pointer",
                      background: "transparent",
                      border: "1px solid var(--border)",
                      borderLeft: "none",
                      color: "var(--muted)",
                    }}
                    aria-label="Mostrar/Ocultar clave"
                    title="Mostrar/Ocultar clave"
                  >
                    <i className={`bi ${showPass ? "bi-eye" : "bi-eye-slash"}`} />
                  </button>
                </div>
              </div>

              <div className="mb-3">
                <Link to="/olvide-password" style={{ color: "#daa136", fontSize: 14 }}>
                  ¿Olvidó su clave?
                </Link>
              </div>

              <button
                className="btn w-100 py-2"
                type="submit"
                disabled={loading}
                style={{
                  background: "#daa136",
                  color: "#0c1222",
                  fontWeight: 700,
                  borderRadius: 10,
                  opacity: loading ? 0.85 : 1,
                }}
              >
                {loading ? "Ingresando..." : "Iniciar sesión"}
              </button>

              <div className="text-center my-3" style={{ color: "var(--muted)" }}>
                o iniciar sesión con
              </div>

              <button
                className="btn w-100 py-2"
                type="button"
                onClick={handleGoogleLogin}
                style={{
                  background: "#b02b2b",
                  color: "#fff",
                  fontWeight: 700,
                  borderRadius: 10,
                  cursor: "pointer",
                }}
              >
                <i className="bi bi-google me-2" />
                Correo Institucional
              </button>

              <div className="mt-3" style={{ color: "var(--muted)", fontSize: 13 }}>
                Cuenta Secretaria: 22.222.222-2 / Secretaria123* <br/>
                Cuenta Academico: 33.333.333-3 / Academico123* <br/>
                Cuenta Academico: 44.444.444-4 / Academico123*
              </div>
              
            </form>
          </div>

          {/* DERECHA */}
          <div
            className="col-12 col-lg-6 p-4 p-lg-5"
            style={{
              borderLeft: "1px solid var(--border)",
              background: "rgba(0,0,0,.12)",
            }}
          >
            <div className="mb-4">
              <div className="fw-bold mb-2" style={{ color: "#daa136" }}>
                Plataformas de Apoyo a la Docencia
              </div>

              <div className="d-flex gap-2 flex-wrap">
                <a href="https://elearn.uta.cl/" target="_blank" rel="noopener noreferrer">
                  <img
                    src={logoElearn}
                    alt="DIDO Elearn UTA"
                    style={{
                      height: 52,
                      borderRadius: 8,
                      border: "1px solid var(--border)",
                      background: "#fff",
                      padding: "4px 8px",
                      objectFit: "contain",
                      cursor: "pointer",
                    }}
                  />
                </a>
                <a href="http://utamed.uta.cl/utamed/" target="_blank" rel="noopener noreferrer">
                  <img
                    src={logoUtamed}
                    alt="UTA Med"
                    style={{
                      height: 52,
                      borderRadius: 8,
                      border: "1px solid var(--border)",
                      background: "#fff",
                      padding: "4px 8px",
                      objectFit: "contain",
                      cursor: "pointer",
                    }}
                  />
                </a>
              </div>
            </div>

            <div className="mb-4">
              <div className="fw-bold mb-2" style={{ color: "#daa136" }}>
                Política de Privacidad
              </div>
              <div style={{ color: "var(--muted)" }}>
                Conoce las políticas de privacidad del sitio web de la Universidad. <br/>
                <a
                  href="https://portal.uta.cl/assets/documentos/Politicas_de_Privacidad_Intranet_y_Decreto.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "#daa136", textDecoration: "none" }}
                >
                  Leer más
                </a>
              </div>
            </div>

            <div>
              <div className="fw-bold mb-2" style={{ color: "#daa136" }}>
                Solicita Ayuda
              </div>
              <div style={{ color: "var(--muted)" }}>
                Correo: <a
                  href="https://portal.uta.cl/assets/documentos/contactos_intranet.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "#daa136", textDecoration: "none" }}
                >
                  Ver Contactos
                </a>
                <br />
                Horario: Lunes a Jueves 08:30 - 17:30
                <br />
                Viernes 08:30 - 16:30
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}