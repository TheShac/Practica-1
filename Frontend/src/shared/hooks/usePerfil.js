import { useEffect, useState } from "react";
import { updateStoredUser } from "@/core/auth/session.js";

// Carga, edición y guardado de un perfil. `form` es null mientras no se edita.
// cargar, guardar y aFormulario deben ser estables (definidas fuera del componente).
export function usePerfil({ cargar, guardar, aFormulario }) {
  const [perfil, setPerfil] = useState(null);
  const [form, setForm] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const avisar = (message, type = "success") => setToast({ show: true, message, type });

  useEffect(() => {
    cargar()
      .then(setPerfil)
      .catch((err) => setToast({ show: true, message: err.message, type: "error" }))
      .finally(() => setLoading(false));
  }, [cargar]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      const data = await guardar({ ...form, correos: form.correos.map((mail) => ({ mail })) });
      setPerfil(data);
      setForm(null);
      updateStoredUser({ nombre: `${data.usuario.primer_nombre} ${data.usuario.primer_apellido}` });
      avisar("Perfil actualizado");
    } catch (err) {
      avisar(err.message, "error");
    } finally {
      setGuardando(false);
    }
  };

  return {
    perfil,
    form,
    loading,
    onSubmit,
    onChange: (cambios) => setForm((f) => ({ ...f, ...cambios })),
    header: {
      editando: form !== null,
      guardando,
      onEditar: () => setForm(aFormulario(perfil)),
      onCancelar: () => setForm(null),
    },
    toast: { ...toast, onClose: () => setToast((t) => ({ ...t, show: false })) },
  };
}
