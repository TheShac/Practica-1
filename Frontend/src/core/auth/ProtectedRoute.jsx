import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getSession, homeFor, logout, refreshSession } from "@/core/auth/session.js";

// Si el access token venció (pestaña dormida, equipo suspendido), intenta renovarlo
// antes de decidir. Mientras tanto muestra "Cargando...".
function useSesionVigente() {
  const inicial = getSession();
  const [estado, setEstado] = useState(inicial?.expired ? "renovando" : "listo");

  useEffect(() => {
    if (estado !== "renovando") return;
    let activo = true;
    refreshSession().then((r) => {
      if (!activo) return;
      if (r.ok) setEstado("listo");
      else logout(r.code === "RED" ? undefined : r.code);
    });
    return () => { activo = false; };
  }, [estado]);

  return { session: estado === "listo" ? getSession() : null, renovando: estado === "renovando" };
}

const Cargando = () => (
  <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{ color: "var(--muted)" }}>
    Cargando...
  </div>
);

// Sin sesión → login. Con sesión pero rol no permitido → inicio de su propio rol.
export default function ProtectedRoute({ allowedRoles, children }) {
  const { session, renovando } = useSesionVigente();
  if (renovando) return <Cargando />;
  if (!session) return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(session.rol)) {
    return <Navigate to={homeFor(session.rol)} replace />;
  }
  return children;
}

// Para el login: si ya hay sesión, va directo a su inicio.
export function PublicOnlyRoute({ children }) {
  const session = getSession();
  return session ? <Navigate to={homeFor(session.rol)} replace /> : children;
}

// Cualquier ruta inexistente → inicio de su rol (o login si no hay sesión).
export function FallbackRedirect() {
  const session = getSession();
  return <Navigate to={session ? homeFor(session.rol) : "/"} replace />;
}
