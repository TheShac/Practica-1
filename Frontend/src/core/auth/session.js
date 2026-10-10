const API_URL = import.meta.env.VITE_API_URL;

// Tiempos de inactividad (configurables con variables VITE_ en Frontend/src/.env).
export const IDLE_MS    = Number(import.meta.env.VITE_IDLE_MINUTES ?? 15) * 60 * 1000;
export const WARNING_MS = Number(import.meta.env.VITE_IDLE_WARNING_SECONDS ?? 120) * 1000;

export const LAST_ACTIVITY_KEY = "lastActivity";
const SESSION_ENDED_KEY        = "sessionEnded";

// Marca "ahora" como última actividad (al iniciar sesión, para no heredar un valor viejo).
export function touchActivity() {
  try { localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now())); } catch { /* sin almacenamiento */ }
}

export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("role");
  localStorage.removeItem(LAST_ACTIVITY_KEY);
}

// Lee la expiración (ms) del JWT sin librerías.
export function getTokenExpiry(token) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.exp ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

let refreshPromise = null;

// Renueva el access token con la cookie del refresh token. Si varias partes
// lo piden a la vez comparten una sola petición.
// Resultado: "ok" | "denied" (sesión inválida/expirada) | "error" (red/servidor).
export function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/auth/refresh`, {
      method:      "POST",
      credentials: "include",
    })
      .then(async (res) => {
        if (res.status === 401) return "denied";
        if (!res.ok) return "error";
        const { token } = await res.json();
        localStorage.setItem("token", token);
        return "ok";
      })
      .catch(() => "error")
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

// Cierra la sesión: revoca el refresh token en el servidor, limpia el
// almacenamiento y redirige. Avisa a las demás pestañas.
// reason: "logout" | "idle" | "expired"
export async function endSession(reason = "logout") {
  try {
    await fetch(`${API_URL}/auth/logout`, { method: "POST", credentials: "include" });
  } catch { /* se cierra la sesión local igualmente */ }

  clearSession();
  try { localStorage.setItem(SESSION_ENDED_KEY, JSON.stringify({ reason, at: Date.now() })); } catch { /* sin almacenamiento */ }
  redirectAfterEnd(reason);
}

export function redirectAfterEnd(reason) {
  const query = reason === "idle" ? "?idle=1" : reason === "expired" ? "?expired=1" : "";
  window.location.replace(`/${query}`);
}

// Ejecuta cb cuando otra pestaña cierra la sesión. Devuelve la función para desuscribirse.
export function onSessionEndedElsewhere(cb) {
  const handler = (e) => {
    if (e.key !== SESSION_ENDED_KEY || !e.newValue) return;
    try { cb(JSON.parse(e.newValue).reason); } catch { cb("logout"); }
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
}
