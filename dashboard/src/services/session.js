// Único lugar que sabe dónde y cómo se guarda el token de acceso (JWT) del panel.
//
// Se usa sessionStorage y no localStorage: el token desaparece al cerrar la pestaña y no se
// comparte entre pestañas. Sigue siendo legible por cualquier script de la página (XSS), por eso
// el token de la API dura solo 15 minutos y el panel nunca muestra HTML que no sea suyo.
const TOKEN_KEY = "token";

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const saveToken = (token) => sessionStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => sessionStorage.removeItem(TOKEN_KEY);
