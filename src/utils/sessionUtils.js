/**
 * Devuelve la identidad guardada en la sesión del servidor.
 * @param {import("express").Request} req - Petición con la sesión cargada.
 * @returns {object|null} Usuario autenticado o null si es visitante.
 */
function readUser(req) {
    return req.session?.user ?? null;
}

module.exports = { readUser };