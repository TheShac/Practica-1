import Toast from "@/shared/components/ui/feedback/Toast.jsx";
import { DatosPersonales, PerfilHeader, Seccion } from "@/shared/components/perfil/PerfilUsuario.jsx";
import { usePerfil } from "@/shared/hooks/usePerfil.js";
import { getMiPerfil, updateMiPerfil } from "@/shared/services/cuenta.service.js";
import { personalAFormulario } from "@/shared/utils/perfil.js";

export default function PerfilBasico() {
  const { perfil, form, loading, onSubmit, onChange, header, toast } = usePerfil({
    cargar: getMiPerfil,
    guardar: updateMiPerfil,
    aFormulario: personalAFormulario,
  });

  if (loading) return <p>Cargando...</p>;
  if (!perfil) return <><Toast {...toast} /><p>No se encontró perfil</p></>;

  return (
    <form className="perfil-wrapper perfil-usuario" onSubmit={onSubmit}>
      <Toast {...toast} />
      <PerfilHeader usuario={perfil.usuario} {...header} />

      <Seccion titulo="Información Laboral">
        <DatosPersonales perfil={perfil} form={form} onChange={onChange} />
      </Seccion>
    </form>
  );
}
