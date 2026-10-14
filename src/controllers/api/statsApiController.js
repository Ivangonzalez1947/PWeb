const statsService = require("../../services/statsService");

/**
 * Devuelve el total de productos y categorías en JSON.
 * Alimenta las tarjetas métricas del Dashboard.
 *
 * @param {object} req - Petición HTTP.
 * @param {object} res - Respuesta HTTP.
 * @param {Function} next - Continúa con el middleware de errores.
 */
function getStats(req, res, next) {
    try {
        // Los conteos cambian con cada alta o baja: evitamos datos en caché.
        res.set("Cache-Control", "no-store");

        return res.status(200).json(statsService.getStats());
    } catch (error) {
        return next(error);
    }
}


module.exports = {
    getStats
};
