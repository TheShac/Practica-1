// Reglas de contraseña segura
export const REGLAS_CLAVE = [
  { id: "minuscula", mensaje: "Al menos una minúscula", cumple: (c) => /[a-záéíóúñü]/.test(c) },
  { id: "mayuscula", mensaje: "Al menos una mayúscula", cumple: (c) => /[A-ZÁÉÍÓÚÑÜ]/.test(c) },
  { id: "numero", mensaje: "Al menos un número", cumple: (c) => /\d/.test(c) },
  { id: "especial", mensaje: "Al menos un caracter especial", cumple: (c) => /[^A-Za-z0-9áéíóúÁÉÍÓÚñÑüÜ\s]/.test(c) },
  { id: "largo", mensaje: "Mínimo 8 caracteres", cumple: (c) => c.length >= 8 },
  { id: "repetidos", mensaje: "Sin 3 o más caracteres iguales seguidos", cumple: (c) => !/(.)\1\1/.test(c) },
];

export function evaluarClave({ actual = "", nueva = "", confirmacion = "" }) {
  const siHayNueva = (ok) => (nueva === "" ? null : ok);
  return [
    ...REGLAS_CLAVE.map((r) => ({ id: r.id, mensaje: r.mensaje, ok: siHayNueva(r.cumple(nueva)) })),
    {
      id: "coinciden",
      mensaje: "Las contraseñas nuevas deben coincidir",
      ok: confirmacion === "" ? null : nueva !== "" && nueva === confirmacion,
    },
    { id: "distinta", mensaje: "Distinta de la clave actual", ok: siHayNueva(actual === "" || nueva !== actual) },
  ];
}
