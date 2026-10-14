// Reutilizamos la conexión compartida a SQLite.
const db = require("../../db/database");

const countProducts = db.prepare(`
    SELECT COUNT(*) AS total
    FROM products
`);

const countCategories = db.prepare(`
    SELECT COUNT(*) AS total
    FROM categories
`);


/**
 * Cuenta los productos registrados en SQLite.
 *
 * @returns {number} Cantidad total de productos.
 */
function getTotalProducts() {
    return countProducts.get().total;
}


/**
 * Cuenta las categorías registradas en SQLite.
 *
 * @returns {number} Cantidad total de categorías.
 */
function getTotalCategories() {
    return countCategories.get().total;
}


module.exports = {
    getTotalProducts,
    getTotalCategories
};
