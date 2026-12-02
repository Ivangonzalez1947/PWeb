const db = require("../../db/database");

/**
 * Lista los pedidos de una cuenta del más reciente al más antiguo.
 * @param {number} userId - ID de la cuenta autenticada.
 * @returns {{id: number, total: number}[]} Pedidos de esa cuenta.
 */
function findByUserId(userId) {
    return db.prepare(`
        SELECT id, total
        FROM orders
        WHERE user_id = ?
        ORDER BY created_at DESC
        `).all(userId);
}

module.exports = { findByUserId };