export const CAMPOS_NOMBRE = [
  { name: "primer_nombre", label: "Primer nombre", required: true },
  { name: "segundo_nombre", label: "Segundo nombre" },
  { name: "primer_apellido", label: "Primer apellido", required: true },
  { name: "segundo_apellido", label: "Segundo apellido" },
];

export const nombreCompleto = (usuario) =>
  CAMPOS_NOMBRE.map((c) => usuario[c.name]).filter(Boolean).join(" ");

// Datos personales del perfil → formulario (correos como lista de textos)
export function personalAFormulario({ usuario, correos }) {
  return {
    ...Object.fromEntries(CAMPOS_NOMBRE.map((c) => [c.name, usuario[c.name] || ""])),
    telefono: usuario.telefono || "",
    correos: correos.length ? correos.map((c) => c.mail) : [""],
  };
}
