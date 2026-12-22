import { NavLink } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";

export default function Sidebar({ collapsed, abierto = false, onNavigate }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const raw = localStorage.getItem("user");
    if (raw) {
      try {
        setUser(JSON.parse(raw));
      } catch {
        setUser(null);
      }
    }
  }, []);

  const rol = user?.rol || "Academico";

  const menu = useMemo(() => {
    // Menú Académico
    const academico = [
      { to: "/academico/home", icon: "bi-speedometer2", label: "Home" },
      { type: "section", label: "ACADÉMICO" },
      {
        type: "submenu",
        icon: "bi-journal-text",
        label: "Tesis",
        children: [
          { to: "/academico/tesis/magister", label: "Magíster" },
          { to: "/academico/tesis/doctorado", label: "Doctorado" },
        ],
      },
      { to: "/academico/publicaciones", icon: "bi-file-earmark-text", label: "Publicaciones" },
      { to: "/academico/libros", icon: "bi-book", label: "Libros" },
      { to: "/academico/cap-libro", icon: "bi-journal-bookmark", label: "Capítulos de libro" },
      { to: "/academico/investigacion", icon: "bi-diagram-3", label: "Investigación" },
      { to: "/academico/patentes", icon: "bi-award", label: "Patentes" },
      { to: "/academico/intervencion", icon: "bi-briefcase", label: "Proyecto de Intervencion"},
      { to: "/academico/consultorias", icon: "bi-briefcase-fill", label: "Consultorías" },
    ];

    // Menú Secretaria
    const secretaria = [
      { to: "/profesional-apoyo/home", icon: "bi-speedometer2", label: "Home" },
      { type: "section", label: "SECRETARÍA" },
      { to: "/profesional-apoyo/ficha-academicas", icon: "bi-people", label: "Ficha Académicas" },
      { to: "/profesional-apoyo/reportes", icon: "bi-clipboard-data", label: "Reportes" },
      { to: "/profesional-apoyo/notificaciones", icon: "bi-bell", label: "Notificaciones" },
    ];

    // Menú Admin
    const admin = [
      { to: "/admin/dashboard", icon: "bi-speedometer2", label: "Dashboard" },
      { type: "section", label: "ADMIN" },
      { to: "/admin/usuarios", icon: "bi-person-gear", label: "Usuarios" },
      { to: "/admin/roles", icon: "bi-shield-lock", label: "Roles" },
    ];

    if (rol === "Secretaria") return secretaria;
    if (rol === "Admin") return admin;
    return academico;
  }, [rol]);

  const title =
    rol === "Secretaria" ? "Profesional de Apoyo" : rol === "Admin" ? "Admin" : "Académico";

  const sidebarWidth = collapsed ? "80px" : "260px";

  return (
    <aside
      className={`app-sidebar ${abierto ? "abierto" : ""}`}
      style={{
        width: sidebarWidth,
        minWidth: sidebarWidth,
        maxWidth: sidebarWidth,
        flexShrink: 0,
        background: "#2a406a",
        transition: "width .2s ease, min-width .2s ease, max-width .2s ease",
        minHeight: "100vh",
        padding: "20px 15px",
        overflowX: "hidden",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Cabecera con la misma altura y línea inferior que el Topbar */}
      <div
        className="d-flex align-items-center gap-2"
        style={{
          height: 73,
          margin: "-20px -15px 16px",
          padding: "0 15px",
          borderBottom: "1px solid rgba(0,0,0,.2)",
          boxSizing: "border-box",
          flexShrink: 0,
        }}
      >
        <img
          src="/logo_UTA.png"
          alt="UTA"
          style={{ width: 42, height: 42, objectFit: "contain", flexShrink: 0 }}
        />

        {!collapsed && (
          <div style={{ overflow: "hidden", whiteSpace: "nowrap" }}>
            <div style={{ color: "#daa136", fontWeight: 700, fontSize: "16px" }}>
              {title}
            </div>
            <div style={{ color: "#daa136", fontSize: "13px" }}>
              Portal {title}
            </div>
          </div>
        )}
      </div>

      <nav className="d-flex flex-column gap-2" style={{ flexGrow: 1 }}>
        {menu.map((item, idx) => {
          if (item.type === "section") {
            return (
              !collapsed && (
                <div
                  key={`sec-${idx}`}
                  style={{
                    marginTop: "15px",
                    marginBottom: "5px",
                    fontSize: "11px",
                    letterSpacing: "1px",
                    color: "#daa136",
                    fontWeight: 600,
                    paddingLeft: 10,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                  }}
                >
                  {item.label}
                </div>
              )
            );
          }

          if (item.type === "submenu") {
            return (
              <div key={`submenu-${idx}`}>
                <div
                  className="d-flex align-items-center gap-2 px-3 py-2 rounded"
                  style={{ color: "#fff", whiteSpace: "nowrap", overflow: "hidden" }}
                >
                  <i className={`bi ${item.icon}`} style={{ flexShrink: 0 }} />
                  {!collapsed && <span>{item.label}</span>}
                </div>

                {!collapsed && (
                  <div style={{ paddingLeft: "30px" }}>
                    {item.children.map((child) => (
                      <NavLink
                        key={child.to}
                        to={child.to}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          `d-block px-2 py-1 rounded ${
                            isActive ? "bg-secondary bg-opacity-50" : ""
                          }`
                        }
                        style={{
                          color: "#fff",
                          fontSize: "14px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                        }}
                      >
                        {child.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                `d-flex align-items-center gap-2 px-3 py-2 rounded ${
                  isActive ? "bg-secondary bg-opacity-50" : ""
                }`
              }
              style={{
                color: "#fff",
                textDecoration: "none",
                whiteSpace: "nowrap",
                overflow: "hidden",
              }}
            >
              <i className={`bi ${item.icon}`} style={{ flexShrink: 0 }} />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {!collapsed && (
        <div
          style={{
            marginTop: "20px",
            paddingTop: "12px",
            borderTop: "1px solid rgba(255,255,255,0.15)",
            fontSize: "11px",
            color: "rgba(255,255,255,0.65)",
            lineHeight: "1.4",
          }}
        >
          <div style={{ marginBottom: "6px" }}>
            <strong>Creado por</strong><br />
            Trinidad Aguirre L.<br />
            Profesional – Postgrado Historia
          </div>

          <div>
            <strong>Desarrollado por</strong><br />
            Leonardo Rodríguez L.<br />
            Isabel Condori G.
          </div>
        </div>
      )}
    </aside>
  );
}