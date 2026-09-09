
// Convierte el encabezado de cookies en un objeto con claves y valores.
function parseCookies(req) {
  const raw = req.headers.cookie || "";
  return raw.split(";").reduce((acc, item) => {
    const trimmed = item.trim();
    if (!trimmed) return acc;
    const [key, ...rest] = trimmed.split("=");
    if (!key) return acc;
    acc[key] = decodeURIComponent(rest.join("="));
    return acc;
  }, {});
}

// Obtiene el valor de una cookie por su nombre.
function getCookieValue(req, key) {
  const cookies = parseCookies(req);
  return cookies[key] || null;
}

// Envía una cookie con fecha vencida para que el navegador la elimine.
function clearCookie(res, key) {
  res.append("Set-Cookie", `${key}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly`);
}

module.exports = {
  getCookieValue,
  clearCookie
};