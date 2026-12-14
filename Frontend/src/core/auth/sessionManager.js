// Vigila la sesión mientras la app está abierta:
//  - registra la actividad real del usuario (mouse, teclado, scroll, toques)
//  - renueva el access token antes de que venza (solo si no pasó el límite de inactividad)
//  - cierra la sesión al cumplirse el tiempo de inactividad
import {
  getSession, idleLimitMs, logout, msSinActividad, refreshSession, touchActivity,
} from "@/core/auth/session.js";

const EVENTOS = ["mousemove", "mousedown", "keydown", "scroll", "wheel", "touchstart"];
const THROTTLE_ACTIVIDAD_MS = 10_000;  // no escribir localStorage en cada movimiento
const INTERVALO_REVISION_MS = 15_000;
const RENOVAR_ANTES_MS = 2 * 60_000;   // renovar 2 min antes de que venza el access token

let iniciado = false;
let ultimaEscritura = 0;
let revisando = false;

function onActividad() {
  const ahora = Date.now();
  if (ahora - ultimaEscritura < THROTTLE_ACTIVIDAD_MS) return;
  ultimaEscritura = ahora;
  if (getSession()) touchActivity();
}

async function revisar() {
  if (revisando) return;
  const s = getSession();
  if (!s) return;
  revisando = true;
  try {
    if (msSinActividad() >= idleLimitMs()) {
      await logout("inactividad");
      return;
    }
    if (s.exp - Date.now() <= RENOVAR_ANTES_MS) {
      const r = await refreshSession();
      if (!r.ok && r.code !== "RED") await logout(r.code);
    }
  } finally {
    revisando = false;
  }
}

export function startSessionManager() {
  if (iniciado) return;
  iniciado = true;

  EVENTOS.forEach((e) => window.addEventListener(e, onActividad, { passive: true }));
  setInterval(revisar, INTERVALO_REVISION_MS);

  // Al volver a la pestaña (o despertar el equipo) revisar de inmediato
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") revisar();
  });

  // Si otra pestaña cerró la sesión, esta también vuelve al login
  window.addEventListener("storage", (e) => {
    if (e.key === "token" && !e.newValue && window.location.pathname !== "/") {
      window.location.replace("/");
    }
  });
}
