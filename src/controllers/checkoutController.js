// Modelo que calcula el resumen del carrito.
const cartModel = require("../models/cartModel");
// Permite eliminar las cookies del carrito y del descuento.
const { clearCookie } = require("../utils/cookiesUtils");

// Funciones que leen las cookies del carrito y del descuento.
const { readCart, writeCart } = require("../utils/cartUtils");
const { readDiscountCode } = require("../utils/discountUtils");

// Muestra la página para finalizar la compra.
function showCheckout(req, res) {
  // Obtenemos los datos guardados en las cookies.
  const cart = readCart(req);
  const couponCode = readDiscountCode(req);

  // Calculamos el mismo resumen que utiliza la página del carrito.
  const summary = cartModel.getSummary(cart, couponCode);

  // Si no hay productos válidos, volvemos al carrito.
  if (!summary.cartItems.length) {
    return res.redirect("/cart");
  }

  // Enviamos el resumen a la vista del checkout.
  return res.render("pages/checkout", summary);
}

// Procesa la finalización de la compra simulada.
function processCheckout(req, res) {
  // Leemos el carrito actual.
  const cart = readCart(req);

  // Si está vacío, volvemos al carrito.
  if (!cart.length) {
    return res.redirect("/cart");
  }

  // Vaciamos el carrito almacenado en la sesión y quitamos el descuento del navegador.
  writeCart(req, []);
  clearCookie(res, "discountCode");

  // Redirigimos a la página de confirmación.
  return res.redirect("/order-success");
}

// Muestra la confirmación de la compra simulada.
function showOrderSuccess(req, res) {
  return res.render("pages/order-success");
}

module.exports = {
  showCheckout,
  processCheckout,
  showOrderSuccess
};