import { useEffect, useState } from "react";
import Toast from "@/shared/components/ui/feedback/Toast.jsx";
import { getMiPerfil, updateMiPerfil } from "@/shared/services/cuenta.service.js";

const CORREO_EMPTY = { mail: "" };
const ROL_VISIBLE = { Secretaria: "Profesional de Apoyo", Admin: "Admin" };

function aFormulario(data) {
  return {
    ...data.usuario,
    segundo_nombre: data.usuario?.segundo_nombre || "",
    segundo_apellido: data.usuario?.segundo_apellido || "",
    telefono: data.usuario?.telefono || "",
    correos: data.correos?.length ? data.correos.map((c) => ({ mail: c.mail })) : [{ ...CORREO_EMPTY }],
  };
}

export default function PerfilBasico() {
  const [perfil, setPerfil] = useState(null);
  const [formData, setFormData] = useState(null);
  const [editando, setEditando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  useEffect(() => {
    getMiPerfil()
      .then((data) => { setPerfil(data); setFormData(aFormulario(data)); })
      .catch((err) => setToast({ show: true, message: err.message, type: "error" }))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleCorreoChange = (index, value) => {
    const nuevos = formData.correos.map((c, i) => (i === index ? { mail: value } : c));
    setFormData({ ...formData, correos: nuevos });
  };

  const agregarCorreo = () => setFormData({ ...formData, correos: [...formData.correos, { ...CORREO_EMPTY }] });

  const eliminarCorreo = (index) => {
    const nuevos = formData.correos.filter((_, i) => i !== index);
    setFormData({ ...formData, correos: nuevos.length ? nuevos : [{ ...CORREO_EMPTY }] });
  };

  const handleGuardar = async () => {
    setGuardando(true);
    try {
      const data = await updateMiPerfil(formData);
      setPerfil(data);
      setFormData(aFormulario(data));
      setEditando(false);

      // Mantener actualizado el nombre que muestra el topbar
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem("user", JSON.stringify({
        ...user,
        nombre: `${data.usuario.primer_nombre} ${data.usuario.primer_apellido}`,
      }));
      setToast({ show: true, message: "Perfil actualizado", type: "success" });
    } catch (err) {
      setToast({ show: true, message: err.message, type: "error" });
    } finally {
      setGuardando(false);
    }
  };

  const handleCancelar = () => {
    setFormData(aFormulario(perfil));
    setEditando(false);
  };

  if (loading) return <p>Cargando...</p>;
  if (!perfil) return <p>No se encontró perfil</p>;

  return (
    <div className="perfil-wrapper">
      <Toast show={toast.show} message={toast.message} type={toast.type} onClose={() => setToast((t) => ({ ...t, show: false }))} />

      <div className="perfil-header">
        <h1 className="perfil-title">Mi Perfil</h1>
        <div className="perfil-actions">
          {!editando ? (
            <button className="btn-primary" onClick={() => setEditando(true)}>Editar Perfil</button>
          ) : (
            <>
              <button className="btn-primary" onClick={handleGuardar} disabled={guardando}>
                {guardando ? "Guardando..." : "Guardar"}
              </button>
              <button className="btn-primary" onClick={handleCancelar} disabled={guardando}>Cancelar</button>
            </>
          )}
        </div>
      </div>

      {/* INFORMACIÓN PERSONAL */}
      <div className="perfil-card">
        <h2>Información Personal</h2>
        <div className="perfil-grid">
          <div className="form-group">
            <label>Primer Nombre</label>
            <input name="primer_nombre" value={formData.primer_nombre || ""} onChange={handleChange} disabled={!editando} />
          </div>
          <div className="form-group">
            <label>Segundo Nombre</label>
            <input name="segundo_nombre" value={formData.segundo_nombre} onChange={handleChange} disabled={!editando} />
          </div>
          <div className="form-group">
            <label>Primer Apellido</label>
            <input name="primer_apellido" value={formData.primer_apellido || ""} onChange={handleChange} disabled={!editando} />
          </div>
          <div className="form-group">
            <label>Segundo Apellido</label>
            <input name="segundo_apellido" value={formData.segundo_apellido} onChange={handleChange} disabled={!editando} />
          </div>
          <div className="form-group">
            <label>RUT</label>
            <input name="rut" value={formData.rut} disabled />
          </div>
        </div>
      </div>

      {/* INFORMACIÓN LABORAL */}
      <div className="perfil-card">
        <h2>Información Laboral</h2>
        <div className="perfil-grid">
          <div className="form-group">
            <label>Rol</label>
            <input value={ROL_VISIBLE[formData.rol_nombre] ?? formData.rol_nombre ?? ""} disabled />
          </div>
        </div>
      </div>

      {/* CONTACTO */}
      <div className="perfil-card">
        <h2>Contacto</h2>
        <div className="perfil-grid">
          <div className="form-group">
            <label>Teléfono</label>
            <input name="telefono" value={formData.telefono} onChange={handleChange} disabled={!editando} />
          </div>
        </div>

        <div style={{ margin: "25px 0 15px 0" }}>
          <label>Correos Electrónicos</label>
        </div>

        {formData.correos.map((correo, index) => (
          <div key={index} className="perfil-correo-row">
            <input
              style={{ flex: 1 }}
              type="email"
              value={correo.mail}
              placeholder="correo@ejemplo.cl"
              onChange={(e) => handleCorreoChange(index, e.target.value)}
              disabled={!editando}
            />
            {editando && formData.correos.length > 1 && (
              <button type="button" className="btn-danger-soft" onClick={() => eliminarCorreo(index)}>
                Eliminar
              </button>
            )}
          </div>
        ))}

        {editando && (
          <button type="button" className="btn-primary" onClick={agregarCorreo} style={{ marginTop: "10px" }}>
            + Agregar Correo
          </button>
        )}
      </div>
    </div>
  );
}
