// Modelo que calcula los productos e importes del carrito.
const cartService = require("../services/cartService");
const { readDiscountCode, writeDiscountCode } = require("../utils/discountUtils");
const discountModel = require("../models/discountModel"); // Consultamos los descuentos disponibles
const { clearCookie } = require("../utils/cookiesUtils"); // Permite eliminar el descuento anterior si el código es inválido
const checkoutDraftModel = require("../models/checkoutDraftModel");
const { readDraftId, clearDraftId } = require("../utils/checkoutDraftUtils"); 

// Inyección de WebSocket para emisión en tiempo real (US #3)
const { emitToSession, EVENTS } = require("../services/eventService");

/**
 * Programa el envío del contador cuando termina la respuesta HTTP.
 * Notifica únicamente a las conexiones de la misma sesión.
 * @param {import("express").Request} req - Petición con la sesión del carrito.
 * @param {import("express").Response} res - Respuesta cuyo fin dispara el aviso.
 * @returns {void}
 */
function emitCartCount(req, res) {
      // Avisamos cuando la respuesta termina y la sesión ya fue guardada.
  res.once("finish", () => {              // ejecuta la función una sola vez para esa respuesta.
    const cart = cartService.getCart(req);

    const cartCount = cart.reduce(
      (total, item) => total + item.quantity,
      0
    );

    emitToSession(req.sessionID, EVENTS.CART_UPDATED, { cartCount });
  });
}

// Responde con datos para JavaScript o redirige un formulario normal.
// permite utilizar las mismas rutas con formularios normales y con fetch. Cuando pidamos JSON, devolverá el contador en lugar de una redirección.
function finishCartRequest(req, res, redirectTo) {
    if (req.get("Accept") === "application/json") {
        const cart = cartService.getCart(req);

        const cartCount = cart.reduce(
            (total, item) => total + item.quantity,
            0
        );

        return res.json({ cartCount });
    }

    return res.redirect(redirectTo);
}

/**
 * Devuelve el contador actual del carrito de la sesión en formato JSON.
 * Al pasar por el middleware de sesión, también crea el carrito y la cookie
 * cuando la sesión es nueva (por ejemplo, después de reiniciar el servidor),
 * lo que permite que el WebSocket sea aceptado en el siguiente intento.
 * @param {import("express").Request} req - Petición con la sesión del carrito.
 * @param {import("express").Response} res - Respuesta JSON con { cartCount }.
 * @returns {void}
 */
function getCartCount(req, res) {
    // Evitamos que el navegador reutilice un contador viejo.
    res.set("Cache-Control", "no-store");

    return res.json({ cartCount: res.locals.cartCount });
}

/**
 * Renderiza la página completa del carrito o solo su contenido HTML.
 * Devuelve el fragmento cuando la URL incluye fragment=true.
 * @param {import("express").Request} req - Petición con la sesión y los parámetros.
 * @param {import("express").Response} res - Respuesta utilizada para enviar el HTML.
 * @returns {void}
 */
function showCart(req, res) {
  const couponCode = readDiscountCode(req);
  const summary = cartService.getSummary(req, couponCode);
  const couponState = req.query.coupon; 
  let couponMessage = "";
  let couponStatus = "";

  if (couponState === "applied" && summary.couponCode) {
    couponMessage = `Código ${summary.couponCode} aplicado: ${summary.discountPercent}% de descuento.`;
    couponStatus = "success";
  }

  if (couponState === "invalid") {
    couponMessage = "El código ingresado no es válido.";
    couponStatus = "error";
  }

  // Devuelve solo el contenido del carrito cuando se solicita un fragmento.
  if (req.query.fragment === "true") {  // lee el parámetro de la url /cart?fragment=true
      return res.render("pages/cart", { // procesa la vista de cart.ejs y devuelve el html con los datos actuales
          ...summary,                   // incluye los productos, cantidades e importes calculados
          couponMessage,                // proporciona variables del mensaje de descuento que utiliza la vista
          couponStatus                  // proporciona variables del mensaje de descuento que utiliza la vista
      });
  }

  return res.render("layouts/main", {
    pageTitle: "Carrito | MiEcommerce",
    pageStyles: ["/css/cart.css"],
    bodyClass: "page-cart",
    shellClass: "cart-page-shell",
    contentView: "../pages/cart",
    ...summary,
    couponMessage,
    couponStatus
  });
}

// Procesa la petición para agregar un producto al carrito.
function addToCart(req, res) {
  const productId = req.body.productId;
  cartService.addProduct(req, productId);

  // Emitimos el cambio del carrito a través del WebSocket (US #3)
  emitCartCount(req, res);

  return finishCartRequest(req, res, req.get("Referrer") || "/");
}

// Procesa los botones para aumentar o disminuir cantidades.
function updateCart(req, res) {
   const productId = req.body.productId;
   const action = req.body.action;

    const cart = cartService.updateProduct(req, productId, action);

   if (cart.length === 0) {
     return clearCart(req, res);
    }

   // Emitimos el cambio del carrito a través del WebSocket (US #3)
   emitCartCount(req, res);

   return finishCartRequest(req, res, "/cart");
}

/**
 * Quita un producto y descarta el borrador si el carrito queda vacío.
 */
function removeFromCart(req, res) {
  const productId = req.body.productId;
  const updatedCart = cartService.removeProduct(req, productId);

  if (updatedCart.length === 0) {
    return clearCart(req, res);
  }

  // Emitimos el cambio del carrito a través del WebSocket (US #3)
  emitCartCount(req, res);

  return finishCartRequest(req, res, "/cart");
}


/**
 * Aplica un descuento válido o elimina el descuento anterior.
 * Programa un aviso a las pestañas de la misma sesión.
 * @param {import("express").Request} req - Petición con el código ingresado.
 * @param {import("express").Response} res - Respuesta para guardar la cookie y redirigir.
 * @returns {void}
 */
function applyCoupon(req, res) {
  const discountCode = (req.body.discountCode || "").trim().toUpperCase();
  const isAlphanumeric = /^[A-Z0-9]+$/.test(discountCode);

  if (!isAlphanumeric || !discountModel.getPercentage(discountCode)) {
    clearCookie(res, "discountCode");

    // Eliminar el descuento también modifica el total del carrito.
    emitCartCount(req, res);
      
    return res.redirect("/cart?coupon=invalid");
 }

  writeDiscountCode(res, discountCode);

  // Avisamos a las otras pestañas para que actualicen el carrito.
  emitCartCount(req, res);

  return res.redirect("/cart?coupon=applied");
}


/**
 * Vacía el carrito y elimina su borrador y descuento.
 * Al terminar la respuesta, notifica el contador y el vaciado
 * a las conexiones de la misma sesión.
 * @param {import("express").Request} req - Petición con la sesión del carrito.
 * @param {import("express").Response} res - Respuesta utilizada para confirmar la operación.
 * @returns {void}
 */
function clearCart(req, res) {
  const draftId = readDraftId(req);

  if (draftId) {
    checkoutDraftModel.remove(draftId);
  }

  clearDraftId(res);
  cartService.clear(req);
  clearCookie(res, "discountCode");

  emitCartCount(req, res);

  // Notificamos el vaciado despues de guardar la sesión.
  res.once("finish", () => {
    emitToSession(req.sessionID, EVENTS.CART_EMPTIED, {
      message: "Tu carrito quedó vacío."
    });
  });

  return finishCartRequest(req, res, "/cart");
}

module.exports = {
  showCart,
  getCartCount,
  addToCart,
  updateCart,
  removeFromCart,
  applyCoupon,
  clearCart
};
