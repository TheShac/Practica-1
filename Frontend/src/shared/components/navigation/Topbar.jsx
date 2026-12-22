import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { logout as cerrarSesion } from "@/core/auth/session.js";
import Toast from "@/shared/components/ui/feedback/Toast.jsx";
import ModalCambiarClave from "@/shared/components/modals/cambiarClave/ModalCambiarClave.jsx";

const PORTAL = {
  Admin: { titulo: "Portal Admin", rol: "Admin", icono: "bi-shield-lock", perfil: "/admin/perfil" },
  Secretaria: { titulo: "Portal Profesional de Apoyo", rol: "Profesional de Apoyo", icono: "bi-briefcase", perfil: "/profesional-apoyo/perfil" },
  Academico: { titulo: "Portal Académico", rol: "Académico", icono: "bi-mortarboard", perfil: "/academico/perfil" },
};

function leerUsuario() {
  try {
    return JSON.parse(localStorage.getItem("user")) ?? null;
  } catch {
    return null;
  }
}

export default function Topbar({ onToggleSidebar }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(leerUsuario);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [modalClave, setModalClave] = useState(false);
  const [toast, setToast] = useState({ show: false, message: "" });
  const menuRef = useRef(null);

  const portal = PORTAL[user?.rol] ?? PORTAL.Academico;

  // Refrescar el nombre cuando el usuario edita su perfil
  useEffect(() => {
    const onUpdate = () => setUser(leerUsuario());
    window.addEventListener("user-updated", onUpdate);
    return () => window.removeEventListener("user-updated", onUpdate);
  }, []);

  // Cerrar el menú al hacer clic afuera o con Escape
  useEffect(() => {
    if (!menuAbierto) return;
    const onClick = (e) => { if (!menuRef.current?.contains(e.target)) setMenuAbierto(false); };
    const onKey = (e) => { if (e.key === "Escape") setMenuAbierto(false); };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuAbierto]);

  const elegir = (accion) => () => {
    setMenuAbierto(false);
    accion();
  };

  return (
    <div
      className="topbar px-3 px-md-4 py-3 d-flex align-items-center justify-content-between gap-3"
      style={{
        background: "#2a406a",
        borderBottom: "1px solid rgba(0,0,0,.2)",
        height: 73, // igual a la cabecera del Sidebar
        boxSizing: "border-box",
        // Fijo arriba al hacer scroll (debajo de modales, que usan z-index mayor)
        position: "sticky",
        top: 0,
        zIndex: 1020,
      }}
    >
      <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
        <button
          className="btn btn-sm"
          onClick={onToggleSidebar}
          aria-label="Mostrar u ocultar menú lateral"
          style={{ background: "transparent", border: "1px solid rgba(255,255,255,.25)", color: "#fff" }}
        >
          <i className="bi bi-list fs-5" />
        </button>

        <span className="text-truncate" style={{ color: "#daa136", fontWeight: 600, fontSize: "16px" }}>{portal.titulo}</span>
      </div>

      {/* Menú de usuario */}
      <div className="position-relative flex-shrink-0" ref={menuRef}>
        <button
          type="button"
          className="user-menu-trigger"
          onClick={() => setMenuAbierto((v) => !v)}
          aria-label={`Menú de ${user?.nombre || "usuario"}`}
          aria-haspopup="menu"
          aria-expanded={menuAbierto}
        >
          <span className="user-menu-avatar">
            <i className={`bi ${portal.icono} fs-4 text-white`} />
          </span>
          <span className="text-start d-none d-sm-block" style={{ lineHeight: 1.1 }}>
            <span className="d-block" style={{ color: "#fff", fontWeight: 600, fontSize: "14px" }}>
              {user?.nombre || "Usuario"}
            </span>
            <span className="d-block" style={{ color: "rgba(255,255,255,.75)", fontSize: "12px" }}>
              {portal.rol}
            </span>
          </span>
          <i className={`bi bi-chevron-${menuAbierto ? "up" : "down"} text-white-50 small`} />
        </button>

        {menuAbierto && (
          <div className="user-menu" role="menu">
            {/* En celular el nombre no cabe en la barra */}
            <div className="d-sm-none px-3 py-2" style={{ fontSize: 14 }}>
              <strong>{user?.nombre || "Usuario"}</strong>
              <div style={{ color: "var(--muted)", fontSize: 12 }}>{portal.rol}</div>
            </div>
            <button type="button" role="menuitem" className="user-menu-item" onClick={elegir(() => navigate(portal.perfil))}>
              <i className="bi bi-person" /> Perfil
            </button>
            <button type="button" role="menuitem" className="user-menu-item" onClick={elegir(() => setModalClave(true))}>
              <i className="bi bi-key" /> Cambiar contraseña
            </button>
            <div className="user-menu-divider" />
            <button type="button" role="menuitem" className="user-menu-item text-danger-emphasis" onClick={elegir(() => cerrarSesion())}>
              <i className="bi bi-box-arrow-right" /> Cerrar sesión
            </button>
          </div>
        )}
      </div>

      <ModalCambiarClave
        show={modalClave}
        onClose={() => setModalClave(false)}
        onSuccess={(message) => setToast({ show: true, message })}
      />
      <Toast show={toast.show} message={toast.message} onClose={() => setToast({ show: false, message: "" })} />
    </div>
  );
}
