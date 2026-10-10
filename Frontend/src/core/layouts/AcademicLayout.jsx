import { useState, useCallback, useEffect } from "react";
import { Outlet, useNavigate }              from "react-router-dom";
import Sidebar            from "@/shared/components/navigation/Sidebar.jsx";
import Topbar             from "@/shared/components/navigation/Topbar.jsx";
import { useMobile }      from "@/shared/hooks/useMobile.js";
import Toast              from "@/shared/components/ui/feedback/Toast.jsx";
import { useNotificacionesSSE }                         from "@/shared/hooks/useNotificacionesSSE.js";
import { NotificacionProvider, useNotificacionContext } from "@/shared/context/NotificacionContext.jsx";
import { getCountNoLeidas }                             from "@/features/academico/services/notificacion.service.js";

function LayoutInner() {
  const isMobile                        = useMobile();
  const [collapsed, setCollapsed]       = useState(false);
  const [mobileOpen, setMobileOpen]     = useState(false);
  const [toast, setToast]               = useState({ show: false, asunto: "", mensaje: "" });
  const [noLeidas, setNoLeidas]         = useState(0);
  const { pushNotificacion }            = useNotificacionContext();
  const navigate                        = useNavigate();

  // Cargar count inicial
  useEffect(() => {
    getCountNoLeidas()
      .then((res) => setNoLeidas(res.count ?? 0))
      .catch(() => {});
  }, []);

  const handleNotificacion = useCallback((data) => {
    setToast({ show: true, asunto: data.asunto, mensaje: data.mensaje });
    setNoLeidas((prev) => prev + 1);
    pushNotificacion(data);
  }, [pushNotificacion]);

  useNotificacionesSSE(handleNotificacion);

  const handleBellClick = () => {
    setNoLeidas(0);
    navigate("/academico/dashboard");
  };

  const handleToggleSidebar = () => {
    if (isMobile) setMobileOpen((v) => !v);
    else setCollapsed((v) => !v);
  };

  return (
    <div className="d-flex" style={{ minHeight: "100vh" }}>
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="flex-grow-1 d-flex flex-column" style={{ minWidth: 0 }}>
        <Topbar
          collapsed={collapsed}
          onToggleSidebar={handleToggleSidebar}
          noLeidas={noLeidas}
          onBellClick={handleBellClick}
        />
        <main className="flex-grow-1 p-3 p-md-4" style={{ background: "var(--bg)" }}>
          <Outlet />
        </main>
      </div>

      <Toast
        show={toast.show}
        message={`📬 ${toast.asunto}${toast.mensaje ? ` — ${toast.mensaje.slice(0, 60)}${toast.mensaje.length > 60 ? "…" : ""}` : ""}`}
        type="success"
        onClose={() => setToast((t) => ({ ...t, show: false }))}
      />

    </div>
  );
}

export default function AcademicLayout() {
  return (
    <NotificacionProvider>
      <LayoutInner />
    </NotificacionProvider>
  );
}