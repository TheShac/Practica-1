const API_URL = import.meta.env.VITE_API_URL;

export const HOME_BY_ROL = {
  Admin: "/admin/dashboard",
  Secretaria: "/profesional-apoyo/home",
  Academico: "/academico/home",
};

const KEYS = {
  token: "token",
  user: "user",
  role: "role",
  lastActivity: "lastActivity",
  idleMinutes: "sessionIdleMinutes",
};
const MOTIVO_KEY = "logoutMotivo"; // sessionStorage: por qué se cerró la sesión

export const MOTIVOS = {
  inactividad: "Tu sesión se cerró por inactividad. Vuelve a iniciar sesión.",
  expirada: "Tu sesión alcanzó su duración máxima. Vuelve a iniciar sesión.",
  invalida: "Tu sesión ya no es válida. Vuelve a iniciar sesión.",
};

// Lee el payload del JWT sin verificarlo (la verificación real la hace el backend).
function decodeToken(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function homeFor(rol) {
  return HOME_BY_ROL[rol] ?? "/";
}

// ── Lectura ────────────────────────────────────────────────────────────────

// { token, rol, usuario_id, exp, expired } o null si no hay sesión.
// Un access token vencido NO cierra la sesión: puede renovarse con refreshSession().
export function getSession() {
  const token = localStorage.getItem(KEYS.token);
  if (!token) return null;

  const payload = decodeToken(token);
  if (!payload?.rol || !HOME_BY_ROL[payload.rol]) {
    clearSession();
    return null;
  }
  const exp = payload.exp ? payload.exp * 1000 : Infinity;
  return { token, rol: payload.rol, usuario_id: payload.usuario_id, exp, expired: exp <= Date.now() };
}

export const idleLimitMs = () => (Number(localStorage.getItem(KEYS.idleMinutes)) || 30) * 60 * 1000;

export function msSinActividad() {
  const last = Number(localStorage.getItem(KEYS.lastActivity)) || Date.now();
  return Math.max(0, Date.now() - last);
}

// ── Escritura ──────────────────────────────────────────────────────────────

export function touchActivity() {
  localStorage.setItem(KEYS.lastActivity, String(Date.now()));
}

export function saveSession({ token, user, sesion }, { nuevaSesion = false } = {}) {
  localStorage.setItem(KEYS.token, token);
  localStorage.setItem(KEYS.user, JSON.stringify(user));
  localStorage.setItem(KEYS.role, user?.rol?.toLowerCase() || "");
  if (sesion?.idleMinutes) localStorage.setItem(KEYS.idleMinutes, String(sesion.idleMinutes));
  if (nuevaSesion) touchActivity();
}

// Actualiza los datos visibles del usuario y avisa a la interfaz (Topbar)
export function updateStoredUser(cambios) {
  const user = JSON.parse(localStorage.getItem(KEYS.user) || "{}");
  localStorage.setItem(KEYS.user, JSON.stringify({ ...user, ...cambios }));
  window.dispatchEvent(new Event("user-updated"));
}

export function clearSession() {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
}

export function takeLogoutMotivo() {
  const motivo = sessionStorage.getItem(MOTIVO_KEY);
  sessionStorage.removeItem(MOTIVO_KEY);
  return motivo ? MOTIVOS[motivo] ?? null : null;
}

// ── Refresh (una sola petición a la vez, incluso entre pestañas) ───────────

let refreshEnCurso = null;

async function pedirRefresh() {
  const res = await fetch(`${API_URL}/auth/refresh`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idleSeconds: Math.floor(msSinActividad() / 1000) }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, code: data?.code };
  saveSession(data);
  return { ok: true };
}

// Devuelve { ok: true } o { ok: false, code }.
export function refreshSession() {
  if (refreshEnCurso) return refreshEnCurso;

  const tokenAntes = localStorage.getItem(KEYS.token);
  const tarea = async () => {
    // Si otra pestaña ya renovó mientras esperábamos el lock, no hace falta repetir
    const actual = localStorage.getItem(KEYS.token);
    const s = getSession();
    if (actual && actual !== tokenAntes && s && s.exp - Date.now() > 60_000) return { ok: true };
    return pedirRefresh();
  };

  refreshEnCurso = (navigator.locks?.request
    ? navigator.locks.request("session-refresh", tarea)
    : tarea()
  )
    .catch(() => ({ ok: false, code: "RED" }))
    .finally(() => { refreshEnCurso = null; });

  return refreshEnCurso;
}

// ── Logout ─────────────────────────────────────────────────────────────────

const codeToMotivo = (code) =>
  code === "SESION_INACTIVA" ? "inactividad" : code === "SESION_EXPIRADA" ? "expirada" : "invalida";

// motivo: undefined (salida manual) | "inactividad" | "expirada" | "invalida" | código del backend
export async function logout(motivo) {
  const token = localStorage.getItem(KEYS.token);
  try {
    await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  } catch {
    // aunque falle la red, la sesión local se cierra igual
  }
  clearSession();
  if (motivo) sessionStorage.setItem(MOTIVO_KEY, MOTIVOS[motivo] ? motivo : codeToMotivo(motivo));
  window.location.replace("/");
}
