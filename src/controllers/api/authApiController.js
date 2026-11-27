const authService = require("../../services/authService");

/**
 * Recibe las credenciales de la API y devuelve el token de acceso en JSON.
 * @param {import("express").Request} req - Petición con el email y la contraseña.
 * @param {import("express").Response} res - Respuesta de la API.
 * @param {import("express").NextFunction} next - Manejador de errores de Express.
 * @returns {Promise<import("express").Response|void>}
 */
async function login(req, res, next) {
    const { email, password } = req.body ?? {};

    try {
        const token = await authService.login({ email, password});

        // La respuesta contiene un token de acceso y tiene que quedar fuera de la caché.
        res.set("Cache-Control", "no-store");
        return res.status(200).json({token});
    } catch (error) {
        if (error.status === 401) {
            return res.status(401).json({error: error.message});
        }

        return next(error);
    }
}

/**
 * Devuelve la identidad de quien envió un token válido.
 * Requiere el middleware verifyToken, que completa req.user.
 * @param {import("express").Request} req - Petición con req.user ya verificado.
 * @param {import("express").Response} res - Respuesta de la API.
 * @returns {import("express").Response} Identidad { id, role } en JSON.
 */
function me(req, res) {
    return res.status(200).json(req.user);
}

module.exports = { login, me };