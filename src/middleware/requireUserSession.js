const { readUser } = require("../utils/sessionUtils");

/**
 * Exige una sesión iniciada para acceder a las rutas de la tienda.
 * @param {import("express").Request} req - Petición con la sesión cargada.
 * @param {import("express").Response} res - Respuesta al cliente.
 * @param {import("express").NextFunction} next - Continúa hacia el controlador.
 * @returns {import("express").Response|void}
 */
function requireUserSession(req, res, next) {
    if (readUser(req)) { // Si readUser encuentra al usuario, next permite que se ejecute el controlador.
        return next();
    }

    const isAddingProduct = req.method === "POST"
        && /^\/cart\/add\/?$/i.test(req.baseUrl + req.path);

    const loginUrl = isAddingProduct ? "/login?motivo=agregar-producto" : "/login";

    // Los pedidos con fetch necesitan la URL en JSON para cambiar de página.
    if (req.get("Accept") === "application/json") {
        return res.status(401).json({ error: "Iniciá sesión para continuar.", loginUrl });
    }

    // Si no es una operación con fetch, redirijo al login.
    return res.redirect(303, loginUrl);
}

module.exports = requireUserSession;