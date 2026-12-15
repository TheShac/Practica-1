import { fetcher } from "@/core/api/fetcher";

// Cuenta del usuario con sesión iniciada
export const cambiarClave   = (data) => fetcher.put("/auth/password", data);
export const getMiPerfil    = ()     => fetcher.get("/users/me/perfil");
export const updateMiPerfil = (data) => fetcher.put("/users/me/perfil", data);
