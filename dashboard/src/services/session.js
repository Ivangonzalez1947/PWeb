// Único lugar que sabe dónde y cómo se guarda el token de acceso (JWT) del panel.
//
// Se usa sessionStorage y no localStorage: el token desaparece al cerrar la pestaña y no se
// comparte entre pestañas. Sigue siendo legible por cualquier script de la página (XSS), por eso
// el token de la API dura solo 15 minutos y el panel nunca muestra HTML que no sea suyo.
const TOKEN_KEY = "token";

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const saveToken = (token) => sessionStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => sessionStorage.removeItem(TOKEN_KEY);

/**
 * Momento en que vence el token guardado, leído de su campo `exp`, solo para mostrarlo en el Perfil.
 * No verifica nada: la firma y el vencimiento los comprueba siempre la API.
 * @returns {Date|null} Fecha de vencimiento, o null si no hay token o no se puede leer.
 */
export function getTokenExpiry() {
  const token = getToken();
  if (!token) return null;

  try {
    // El payload del JWT es JSON en base64url (la parte central, entre los dos puntos).
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(payload));

    return typeof exp === "number" ? new Date(exp * 1000) : null;
  } catch {
    return null;
  }
}
