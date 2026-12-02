const { readUser } = require("../utils/sessionUtils");


/**
 * Autoriza el acceso a las vistas de administración.
 * @param {import("express").Request} req - Petición con la sesión cargada.
 * @param {import("express").Response} res - Respuesta al navegador.
 * @param {import("express").NextFunction} next - Continúa hacia el controlador.
 * @returns {import("express").Response|void}
 */
function requireAdminSession(req, res, next) {
    if (readUser(req)?.role !== "admin") {
        return res.status(403).send("Solo una cuenta administradora puede acceder a esta operación.");
    }

    return next();
}

module.exports = requireAdminSession;