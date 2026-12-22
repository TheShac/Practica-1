import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "@/shared/components/navigation/Sidebar.jsx";
import Topbar from "@/shared/components/navigation/Topbar.jsx";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery.js";

export default function AppLayout() {
  const esMovil = useMediaQuery("(max-width: 991.98px)");
  const [collapsed, setCollapsed] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);

  const cerrarMenu = () => setMenuAbierto(false);

  useEffect(() => {
    if (!menuAbierto) return;
    const onKey = (e) => { if (e.key === "Escape") setMenuAbierto(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuAbierto]);

  return (
    <div className="d-flex" style={{ minHeight: "100vh" }}>
      <Sidebar collapsed={!esMovil && collapsed} abierto={menuAbierto} onNavigate={cerrarMenu} />
      {esMovil && menuAbierto && <div className="sidebar-backdrop" onClick={cerrarMenu} />}

      <div className="app-content flex-grow-1 d-flex flex-column">
        <Topbar
          onToggleSidebar={() => (esMovil ? setMenuAbierto((v) => !v) : setCollapsed((v) => !v))}
        />

        <main className="flex-grow-1 p-3 p-md-4" style={{ background: "var(--bg)" }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
