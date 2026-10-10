import { Navigate } from "react-router-dom";
import SessionManager from "./SessionManager.jsx";

export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/" replace />;

  return (
    <>
      {children}
      <SessionManager />
    </>
  );
}
