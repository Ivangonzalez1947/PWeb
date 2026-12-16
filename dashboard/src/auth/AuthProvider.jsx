import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext.js";
import {
  getErrorMessage,
  getMe,
  login as requestLogin,
  setSessionExpiredHandler,
} from "../services/api.js";
import { clearToken, getToken, saveToken } from "../services/session.js";

const NOT_ADMIN_MESSAGE = "Esta cuenta no tiene permisos de administrador.";
const EXPIRED_MESSAGE = "Tu sesión expiró. Inicia sesión de nuevo.";

// Mantiene quién está dentro del panel. Si hay un token guardado al abrir la página, lo valida
// contra la API (GET /auth/me) antes de dejar pasar: así se detectan tokens vencidos o de cuentas
// que ya no existen.
export default function AuthProvider({ children }) {
  const [status, setStatus] = useState(() => (getToken() ? "checking" : "anonymous"));
  const [user, setUser] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    // El interceptor de Axios avisa cuando la API rechaza el token con un 401.
    setSessionExpiredHandler(() => {
      setUser(null);
      setStatus("anonymous");
      setNotice(EXPIRED_MESSAGE);
    });

    return () => setSessionExpiredHandler(() => {});
  }, []);

  useEffect(() => {
    if (!getToken()) return;

    let ignore = false;

    getMe()
      .then((profile) => {
        if (ignore) return;

        if (profile.role !== "admin") {
          clearToken();
          setStatus("anonymous");
          setNotice(NOT_ADMIN_MESSAGE);
          return;
        }

        setUser(profile);
        setStatus("authenticated");
      })
      .catch((error) => {
        // Un 401 ya lo resolvió el interceptor (sesión expirada). Aquí quedan los fallos de red.
        if (ignore || error.response?.status === 401) return;

        clearToken();
        setStatus("anonymous");
        setNotice(getErrorMessage(error));
      });

    // Evita actualizar el estado si el componente se desmontó antes de recibir la respuesta.
    return () => {
      ignore = true;
    };
  }, []);

  /**
   * Inicia sesión. Se rechaza con un Error cuyo mensaje ya es legible para la persona.
   * @param {string} email - Correo de la cuenta.
   * @param {string} password - Contraseña.
   */
  async function login(email, password) {
    let profile;

    try {
      saveToken(await requestLogin(email, password));
      profile = await getMe();
    } catch (error) {
      clearToken();
      throw new Error(getErrorMessage(error), { cause: error });
    }

    // El panel es solo para administradores: un consumidor vería errores 403 al editar.
    if (profile.role !== "admin") {
      clearToken();
      throw new Error(NOT_ADMIN_MESSAGE);
    }

    setUser(profile);
    setStatus("authenticated");
    setNotice("");
  }

  function logout() {
    clearToken();
    setUser(null);
    setStatus("anonymous");
    setNotice("");
  }

  return (
    <AuthContext.Provider value={{ status, user, notice, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
