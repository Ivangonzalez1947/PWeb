// Utilizo la función para obtener una cookie por su nombre.
const { getCookieValue } = require("./cookiesUtils");

// obtiene la cookie sessionUser y convierte su contenido en un objeto con JSON.parse().
function readUser(req) {
    try {
        const raw = getCookieValue(req, "sessionUser");

        // Si no existe la cookie, no hay un usuario de sesión.
        if (!raw) return null

        // Convierto el texto JSON de la cookie en un objeto.
        const parsed = JSON.parse(raw);
        
        return parsed && parsed.name ? parsed : null
    } catch (error) {
        return null;
    }
}

// Para guardar el usuario en una cookie a traves de la respuesta HTTP.
// convierte el objeto en texto mediante JSON.stringify() y lo envía al navegador como cookie.
function writeUser(res, user) { 
    res.append("Set-Cookie", `sessionUser=${encodeURIComponent(JSON.stringify(user))}; Path=/; HttpOnly`); // encodeURIComponent() codifica el texto para transportarlo en el valor de la cookie.
    // Path=/	Permite que el navegador envíe la cookie en las distintas rutas del sitio.
    // HttpOnly	Impide acceder a ella mediante document.cookie desde JavaScript del navegador.
}

module.exports = {
    readUser,
    writeUser
}