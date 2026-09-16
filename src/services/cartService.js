const cartModel = require("../models/cartModel");
const productsService = require("./productsService");
const normalizeId = require("../utils/normalizeId");


/**
 * Valida el ID y comprueba que el producto exista.
 *
 * @param {string|number} value - ID recibido.
 * @returns {number} ID normalizado.
 */
function requireProductId(value) {
  const id = normalizeId(value);

  if (!productsService.getById(id)) {
    const error = new Error("No encontramos ese producto.");
    error.status = 404;
    throw error;
  }

  return id;
}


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


function addProduct(req, productId) {
  // Validamos antes de modificar el carrito.
  const id = requireProductId(productId);
  const cart = getCart(req);
  const added = cartModel.addItem(cart, id);

  if (added) {
    req.session.cart = cart;
  }

  return added;
}

function updateProduct(req, productId, action) {
  const id = requireProductId(productId);
  const cart = getCart(req);

  cartModel.updateQuantity(cart, id, action);
  req.session.cart = cart;

  return cart;
}

function removeProduct(req, productId) {
  const id = requireProductId(productId);
  const cart = getCart(req);
  const updatedCart = cartModel.removeItem(cart, id);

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


function replaceCart(req, cart) {
  const items = Array.isArray(cart) ? cart : [];

  // Validamos todos los IDs antes de reemplazar la sesión.
  const normalizedCart = items.map((item) => ({
    productId: requireProductId(item.productId),
    quantity: item.quantity
  }));

  req.session.cart = normalizedCart;
  return normalizedCart;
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
