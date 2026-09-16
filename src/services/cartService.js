const cartModel = require("../models/cartModel");

/**
 * Servicio que encapsula el estado del carrito almacenado en la sesión.
 * Ningún controlador, modelo o middleware debe acceder directamente a
 * req.session.cart.
 */

/**
 * Obtiene el carrito actual de la sesión y lo inicializa si aún no existe.
 * @param {import("express").Request} req - Petición HTTP actual.
 * @returns {Array<{productId: string, quantity: number}>} El carrito guardado en la sesión.
 */
function getCart(req) {
  if (!Array.isArray(req.session.cart)) {
    req.session.cart = [];
  }

  return req.session.cart;
}

/**
 * Agrega un producto al carrito si existe y tiene stock disponible.
 * @param {import("express").Request} req - Petición HTTP actual.
 * @param {string} productId - Identificador del producto a agregar.
 * @returns {boolean} True si se agregó correctamente, false si fue rechazado.
 */
function addProduct(req, productId) {
  const cart = getCart(req);
  const added = cartModel.addItem(cart, productId);

  if (added) {
    req.session.cart = cart;
  }

  return added;
}

/**
 * Aumenta o disminuye la cantidad de un producto según la acción indicada.
 * @param {import("express").Request} req - Petición HTTP actual.
 * @param {string} productId - Identificador del producto a modificar.
 * @param {string} action - Acción a ejecutar: "increase" o "decrease".
 * @returns {Array<{productId: string, quantity: number}>} El carrito actualizado.
 */
function updateProduct(req, productId, action) {
  const cart = getCart(req);
  cartModel.updateQuantity(cart, productId, action);
  req.session.cart = cart;

  return cart;
}

/**
 * Elimina un producto completo del carrito por su identificador.
 * @param {import("express").Request} req - Petición HTTP actual.
 * @param {string} productId - Identificador del producto a quitar.
 * @returns {Array<{productId: string, quantity: number}>} El carrito sin ese producto.
 */
function removeProduct(req, productId) {
  const cart = getCart(req);
  const updatedCart = cartModel.removeItem(cart, productId);
  req.session.cart = updatedCart;

  return updatedCart;
}

/**
 * Vacía por completo el carrito de la sesión del usuario.
 * @param {import("express").Request} req - Petición HTTP actual.
 */
function clear(req) {
  req.session.cart = [];
}

/**
 * Reemplaza el contenido del carrito por un arreglo nuevo recibido desde otra parte del sistema.
 * @param {import("express").Request} req - Petición HTTP actual.
 * @param {Array<{productId: string, quantity: number}>} cart - Nuevo contenido del carrito.
 * @returns {Array<{productId: string, quantity: number}>} El carrito restaurado en la sesión.
 */
function replaceCart(req, cart) {
  req.session.cart = Array.isArray(cart) ? cart : [];
  return req.session.cart;
}

/**
 * Calcula el resumen del carrito con productos, subtotales, descuento y total final.
 * @param {import("express").Request} req - Petición HTTP actual.
 * @param {string} couponCode - Código de descuento activo, si existe.
 * @returns {{cartItems: Array<any>, subtotal: number, couponCode: string, discountPercent: number, discount: number, total: number}} El resumen del carrito.
 */
function getSummary(req, couponCode) {
  return cartModel.getSummary(getCart(req), couponCode);
}

module.exports = {
  getCart,
  addProduct,
  updateProduct,
  removeProduct,
  clear,
  replaceCart,
  getSummary
};
