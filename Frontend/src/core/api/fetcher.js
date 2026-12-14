import { logout, refreshSession } from "@/core/auth/session.js";

const API_URL = import.meta.env.VITE_API_URL;

function getHeaders(isJson = true) {
  const token = localStorage.getItem("token");
  return {
    ...(isJson && { "Content-Type": "application/json" }),
    ...(token && { Authorization: `Bearer ${token}` }),
  };
}

async function handleResponse(res) {
  const contentType = res.headers.get("Content-Type") || "";
  if (contentType.includes("application/json") === false && res.ok) {
    return res.blob();
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data?.message || `Error ${res.status}`);
    error.status = res.status;
    error.code = data?.code;
    throw error;
  }
  return data;
}

// Hace la petición; si el access token venció, lo renueva una vez y reintenta.
async function request(path, { method = "GET", body } = {}) {
  const isJson = body !== undefined;
  const doFetch = () =>
    fetch(`${API_URL}${path}`, {
      method,
      credentials: "include",
      headers: getHeaders(isJson),
      ...(isJson && { body: JSON.stringify(body) }),
    });

  let res = await doFetch();

  // Las rutas de /auth manejan sus propios 401 (ej: contraseña incorrecta)
  if (res.status === 401 && !path.startsWith("/auth/")) {
    const data = await res.clone().json().catch(() => ({}));
    if (data?.code === "TOKEN_EXPIRADO") {
      const r = await refreshSession();
      if (r.ok) res = await doFetch();
      else if (r.code !== "RED") await logout(r.code);
    } else {
      await logout("invalida");
    }
  }

  return handleResponse(res);
}

export const fetcher = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body }),
  put: (path, body) => request(path, { method: "PUT", body }),
  delete: (path) => request(path, { method: "DELETE" }),
};
