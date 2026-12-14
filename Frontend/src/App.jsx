import AppRouter from "./core/router/AppRouter.jsx";
import { startSessionManager } from "./core/auth/sessionManager.js";

// Vigila actividad, renueva el token y cierra por inactividad (una vez por pestaña)
startSessionManager();

export default function App() {
  return <AppRouter />;
}
