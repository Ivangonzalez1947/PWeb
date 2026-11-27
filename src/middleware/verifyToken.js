const authService = require("../services/authService");

/**
 * Protege una ruta de la API exigiendo un JWT válido.
 * Lee la cabecera Authorization con el formato "Bearer <token>", verifica la
 * firma y el vencimiento mediante authService y deja la identidad en req.user.
 * Responde 401 si el token falta, tiene un formato incorrecto, es inválido o expiró.
 * @param {import("express").Request} req - Petición con la cabecera Authorization.
 * @param {import("express").Response} res - Respuesta de la API.
 * @param {import("express").NextFunction} next - Continúa con la ruta protegida.
 * @returns {void}
 */
function verifyToken(req, res, next) {
    const header = req.get("Authorization");

    if (!header) {
        return rejectRequest(res, "Falta la cabecera Authorization.");
    }

    const match = /^Bearer (\S+)$/i.exec(header.trim());

    if (!match) {
        return rejectRequest(res, "La cabecera Authorization debe tener el formato Bearer <token>.");
    }

    try {
        req.user = authService.verifyAccessToken(match[1]);

        return next();
    } catch (error) {
        if (error.status === 401) {
            return rejectRequest(res, error.message);
        }

        // Los errores inesperados (por ejemplo, falta JWT_SECRET) llegan al manejador general.
        return next(error);
    }
}

/**
 * Responde 401 con un mensaje JSON e indica el esquema de autenticación esperado.
 * @param {import("express").Response} res - Respuesta de la API.
 * @param {string} message - Motivo del rechazo.
 * @returns {import("express").Response} Respuesta enviada.
 */
function rejectRequest(res, message) {
    res.set("WWW-Authenticate", "Bearer");

    return res.status(401).json({ error: message });
}

module.exports = verifyToken;
