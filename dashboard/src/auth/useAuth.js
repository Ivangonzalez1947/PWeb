import { useContext } from "react";
import { AuthContext } from "./AuthContext.js";

// Acceso a la sesión desde cualquier componente que esté dentro de AuthProvider.
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth debe usarse dentro de <AuthProvider>.");
  }

  return context;
}
