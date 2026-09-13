// Reutilizo la función que ya habia hecho antes para leer cookies.
const { getCookieValue } = require("./cookiesUtils");
// Importo función para generar ids random.
const { randomUUID } = require("node:crypto");

// Nombre de la cookie que va a identificar al borrador.
const DRAFT_COOKIE_NAME = "checkoutDraftId";


/**
 * Lee el identificador del borrador desde las cookies de la petición.
 * @param {import("express").Request} req - Petición recibida.
 * @returns {string} Identificador guardado o una cadena vacía si no existe.
 */
function readDraftId(req) {
    return getCookieValue(req, DRAFT_COOKIE_NAME) || "";
}


function createDraftId(res) {
    const id = randomUUID();

    // Indico al navegador que conserve el ID por 7 días.
    res.cookie(DRAFT_COOKIE_NAME, id, {
        maxAge: 7 * 24 * 60 * 60 * 1000, // Duración en milisegundos:
        httpOnly: true,             // Impide que el JavaScript de la página lea la cookie.
        sameSite: "lax",            // Limita su envío en ciertos pedidos originados desde otros sitios.
        secure: false,              // Permite usarla en nuestro entorno local con HTTP.
        path: "/"                   // Permite enviarla en todas las rutas del sitio.
    });

    // Devuelvo el ID para poder guardar el borrador con ese valor.
    return id;
}


function clearDraftId(res) {
    res.clearCookie(DRAFT_COOKIE_NAME, {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        path: "/"
    });
}


module.exports = {
    readDraftId,
    createDraftId,
    clearDraftId
}