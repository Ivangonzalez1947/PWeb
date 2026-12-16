import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./useAuth.js";

// Ruta padre de todo el panel: solo deja ver las rutas hijas (<Outlet />) con sesión iniciada.
// Sin sesión manda a /login y recuerda a qué página se quería entrar para volver después.
export default function ProtectedRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === "checking") {
    return <p role="status">Cargando sesión…</p>;
  }

  if (status === "anonymous") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
