// Modelo que calcula los productos e importes del carrito.
const cartModel = require("../models/cartModel");

// Funciones que leen los datos guardados en las cookies.
const { readCart, writeCart } = require("../utils/cartUtils");
const { readDiscountCode, writeDiscountCode } = require("../utils/discountUtils");
const discountModel = require("../models/discountModel"); // Consultamos los descuentos disponibles
const { clearCookie } = require("../utils/cookiesUtils"); // Permite eliminar el descuento anterior si el código es inválido

// Muestra la página del carrito.
function showCart(req, res) {
  // Obtenemos los datos desde las cookies.
  const cart = readCart(req);
  const couponCode = readDiscountCode(req);

  // Le pedimos al modelo que calcule el resumen.
  const summary = cartModel.getSummary(cart, couponCode);

  // Consultamos el resultado de la aplicación del cupón.
  const couponState = req.query.coupon; // Lee el parámetro coupon de la URL
  let couponMessage = "";
  let couponStatus = "";

  // Mostramos el mensaje de éxito si el descuento sigue disponible.
  if (couponState === "applied" && summary.couponCode) {
    couponMessage =
      `Código ${summary.couponCode} aplicado: ${summary.discountPercent}% de descuento.`;

    couponStatus = "success";
  }

  // Mostramos el mensaje correspondiente a un código inválido.
  if (couponState === "invalid") {
    couponMessage = "El código ingresado no es válido.";
    couponStatus = "error";
  }

  // Enviamos el resumen y los mensajes a la vista.
  return res.render("pages/cart", {
    ...summary,
    couponMessage,
    couponStatus
  });
}

// Procesa la petición para agregar un producto al carrito.
function addToCart(req, res) {
  // Leemos el ID enviado desde el formulario.
  const productId = req.body.productId;

  // Obtenemos el carrito actual.
  const cart = readCart(req);

  // Le pedimos al modelo que agregue una unidad.
  const added = cartModel.addItem(cart, productId);

  // Guardamos el carrito únicamente si se agregó el producto.
  if (added) {
    writeCart(req, cart);
  }

  // Volvemos a la página desde la que se envió el formulario.
  return res.redirect(req.get("Referrer") || "/");
}

// Procesa los botones para aumentar o disminuir cantidades.
function updateCart(req, res) {
  // Leemos el producto y la acción enviados por el formulario.
  const productId = req.body.productId;
  const action = req.body.action;

  // Recuperamos el carrito desde la cookie.
  const cart = readCart(req);

  // Delegamos la modificación al modelo.
  cartModel.updateQuantity(cart, productId, action);

  // Guardamos el carrito y volvemos a mostrarlo.
  writeCart(req, cart);
  return res.redirect("/cart");
}

// Procesa la petición para quitar un producto del carrito.
function removeFromCart(req, res) {
  // Leemos el ID enviado por el formulario.
  const productId = req.body.productId;

  // Obtenemos el carrito actual.
  const cart = readCart(req);

  // El modelo devuelve un nuevo carrito sin ese producto.
  const updatedCart = cartModel.removeItem(cart, productId);

  // Guardamos el nuevo arreglo en la cookie.
  writeCart(req, updatedCart);

  return res.redirect("/cart");
}

// Procesa el código de descuento enviado desde el formulario.
function applyCoupon(req, res) {
  // Quitamos espacios de los extremos y convertimos a mayúsculas.
  const discountCode = (req.body.discountCode || "").trim().toUpperCase();

  // Comprobamos que contenga únicamente letras de A a Z y números.
  const isAlphanumeric = /^[A-Z0-9]+$/.test(discountCode);

  // Consultamos al modelo si el código tiene un descuento disponible.
  if (!isAlphanumeric || !discountModel.getPercentage(discountCode)) {
    // Conservamos la regla existente: un código inválido quita el anterior.
    clearCookie(res, "discountCode");

    return res.redirect("/cart?coupon=invalid");
  }

  // Guardamos el código válido en la cookie.
  writeDiscountCode(res, discountCode);

  return res.redirect("/cart?coupon=applied");
}


function clearCart(req, res) {
  // Reemplazo el carrito por un arreglo vacío.
  writeCart(req, []);
  
  // Quito el cupón asociado al carrito anterior.
  clearCookie(res, "discountCode");

  // Volvemos al carrito para mostrar su estado vacío.
  res.redirect("/cart")
}

module.exports = {
  showCart,
  addToCart,
  updateCart,
  removeFromCart,
  applyCoupon,
  clearCart
};