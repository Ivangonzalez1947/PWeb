import { createContext } from "react";

// Estado de la sesión que comparten el login, las rutas protegidas y la cabecera:
// { status: "checking" | "authenticated" | "anonymous", user, notice, login, logout }
export const AuthContext = createContext(null);
