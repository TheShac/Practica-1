import { useEffect, useRef, useState } from "react";
import SessionExpiryModal from "@/shared/components/modals/SessionExpiryModal.jsx";
import {
  IDLE_MS, WARNING_MS, LAST_ACTIVITY_KEY,
  getTokenExpiry, refreshAccessToken, touchActivity, endSession, redirectAfterEnd, onSessionEndedElsewhere,
} from "./session.js";

// Interacciones que cuentan como "usuario presente". Mover el mouse NO cuenta.
const ACTIVITY_EVENTS   = ["pointerdown", "keydown", "touchstart", "wheel", "scroll"];
const ACTIVITY_THROTTLE = 1000;          // ms entre escrituras de lastActivity
const TICK_MS           = 1000;
const RENEW_BEFORE_MS   = 60 * 1000;     // renovar el token 1 min antes de que venza
const RENEW_RETRY_MS    = 15 * 1000;     // reintento si la renovación falla por red

function readLastActivity() {
  const value = Number(localStorage.getItem(LAST_ACTIVITY_KEY));
  return Number.isFinite(value) && value > 0 ? value : null;
}

// Controla la sesión de cualquier rol:
//  - usuario activo: renueva el token en segundo plano, sin avisos.
//  - usuario inactivo IDLE_MS: muestra el modal con cuenta regresiva.
//  - sin respuesta tras WARNING_MS: cierra la sesión.
// La última actividad se comparte entre pestañas vía localStorage.
export default function SessionManager() {
  const [showWarning, setShowWarning]   = useState(false);
  const [secondsLeft, setSecondsLeft]   = useState(Math.round(WARNING_MS / 1000));
  const [renewing, setRenewing]         = useState(false);

  const warningRef      = useRef(false);
  const lastWriteRef    = useRef(0);
  const lastRenewTryRef = useRef(0);
  const endingRef       = useRef(false);

  useEffect(() => {
    const markActivity = (force = false) => {
      if (warningRef.current && !force) return;   // con el modal abierto solo cuenta "Continuar"
      const now = Date.now();
      if (!force && now - lastWriteRef.current < ACTIVITY_THROTTLE) return;
      lastWriteRef.current = now;
      try { localStorage.setItem(LAST_ACTIVITY_KEY, String(now)); } catch { /* sin almacenamiento */ }
    };

    const finish = (reason) => {
      if (endingRef.current) return;
      endingRef.current = true;
      endSession(reason);
    };

    const setWarning = (value) => {
      warningRef.current = value;
      setShowWarning(value);
    };

    const tick = () => {
      if (endingRef.current) return;

      if (!localStorage.getItem("token")) {      // sesión cerrada desde otra pestaña
        endingRef.current = true;
        redirectAfterEnd("logout");
        return;
      }

      const last = readLastActivity() ?? Date.now();
      const idle = Date.now() - last;

      if (idle >= IDLE_MS + WARNING_MS) {
        finish("idle");
        return;
      }

      if (idle >= IDLE_MS) {
        setSecondsLeft(Math.max(0, Math.ceil((IDLE_MS + WARNING_MS - idle) / 1000)));
        if (!warningRef.current) setWarning(true);
        return;
      }

      // Usuario activo
      if (warningRef.current) setWarning(false);

      const token  = localStorage.getItem("token");
      const expiry = getTokenExpiry(token);
      const now    = Date.now();
      if (expiry && expiry - now < RENEW_BEFORE_MS && now - lastRenewTryRef.current > RENEW_RETRY_MS) {
        lastRenewTryRef.current = now;
        refreshAccessToken().then((result) => {
          if (result === "denied") finish("expired");
        });
      }
    };

    // Al montar: si el equipo estuvo suspendido o la pestaña cerrada demasiado tiempo, se cierra la sesión.
    const last = readLastActivity();
    if (last && Date.now() - last >= IDLE_MS + WARNING_MS) {
      finish("idle");
      return undefined;
    }
    markActivity(true);

    const onActivity = () => markActivity();
    ACTIVITY_EVENTS.forEach((evt) =>
      window.addEventListener(evt, onActivity, { capture: true, passive: true })
    );
    const onVisible = () => { if (document.visibilityState === "visible") tick(); };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", tick);
    const interval = setInterval(tick, TICK_MS);
    const offEnded = onSessionEndedElsewhere((reason) => {
      endingRef.current = true;
      redirectAfterEnd(reason);
    });

    tick();

    return () => {
      ACTIVITY_EVENTS.forEach((evt) => window.removeEventListener(evt, onActivity, { capture: true }));
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", tick);
      clearInterval(interval);
      offEnded();
    };
  }, []);

  const handleRenew = async () => {
    setRenewing(true);
    const result = await refreshAccessToken();
    setRenewing(false);

    if (result === "ok") {
      touchActivity();
      warningRef.current = false;
      setShowWarning(false);
    } else if (result === "denied") {
      endingRef.current = true;
      endSession("expired");
    }
    // "error": se mantiene el modal para reintentar.
  };

  const handleLogout = () => {
    endingRef.current = true;
    endSession("logout");
  };

  return (
    <SessionExpiryModal
      show={showWarning}
      secondsLeft={secondsLeft}
      renewing={renewing}
      onRenew={handleRenew}
      onLogout={handleLogout}
    />
  );
}
