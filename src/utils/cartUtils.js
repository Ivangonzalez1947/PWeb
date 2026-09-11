/**
 * Obtiene el carrito de la sesión.
 * Si todavía no existe, lo inicializa como un arreglo vacío.
 * @param {import("express").Request} req - Petición actual.
 * @returns {Array<{productId: string, quantity: number}>} Carrito de la sesión.
 */
function readCart(req) {
    if (!Array.isArray(req.session.cart)) {
        req.session.cart = [];
    }

    return req.session.cart
}

/**
 * Guarda el arreglo del carrito en la sesión actual.
 * @param {import("express").Request} req - Petición actual.
 * @param {Array<{productId: string, quantity: number}>} cart - Carrito actualizado.
 * @returns {void}
 */
function writeCart(req, cart) {
    req.session.cart = cart;
}

module.exports = {
    readCart, 
    writeCart
}