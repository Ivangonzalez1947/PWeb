// Consultamos los conteos mediante el modelo.
const statsModel = require("../models/statsModel");

/**
 * Obtiene las métricas generales de la tienda.
 *
 * @returns {{totalProducts: number, totalCategories: number}} Conteos actuales.
 */
function getStats() {
    return {
        totalProducts: statsModel.getTotalProducts(),
        totalCategories: statsModel.getTotalCategories()
    };
}


module.exports = {
    getStats
};
