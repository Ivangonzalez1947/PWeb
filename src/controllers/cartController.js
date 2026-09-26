// Modelo que calcula los productos e importes del carrito.
const cartService = require("../services/cartService");
const { readDiscountCode, writeDiscountCode } = require("../utils/discountUtils");
const discountModel = require("../models/discountModel"); // Consultamos los descuentos disponibles
const { clearCookie } = require("../utils/cookiesUtils"); // Permite eliminar el descuento anterior si el código es inválido
const checkoutDraftModel = require("../models/checkoutDraftModel");
const { readDraftId, clearDraftId } = require("../utils/checkoutDraftUtils"); 

// Inyección de WebSocket para emisión en tiempo real (US #3)
const { emitToSession } = require("../services/websocketService");

/**
 * Emite la cantidad total de productos en el carrito a todos los clientes por WebSocket 
 * @param {import("express").Request} req 
 */
function emitCartCount(req) {
    const cart = cartService.getCart(req);

    // Sumamos las unidades de todos los productos del carrito.
    const cartCount = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    emitToSession(req.sessionID, "CART_UPDATED", { cartCount });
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

// Muestra la página del carrito.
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
  emitCartCount(req);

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
   emitCartCount(req);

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
  emitCartCount(req);

  return finishCartRequest(req, res, "/cart");
}

// Procesa el código de descuento enviado desde el formulario.
function applyCoupon(req, res) {
  const discountCode = (req.body.discountCode || "").trim().toUpperCase();
  const isAlphanumeric = /^[A-Z0-9]+$/.test(discountCode);

  if (!isAlphanumeric || !discountModel.getPercentage(discountCode)) {
    clearCookie(res, "discountCode");
    return res.redirect("/cart?coupon=invalid");
  }

  writeDiscountCode(res, discountCode);
  return res.redirect("/cart?coupon=applied");
}

/**
 * Vacía el carrito y elimina su borrador y descuento.
 */
function clearCart(req, res) {
  const draftId = readDraftId(req);

  if (draftId) {
    checkoutDraftModel.remove(draftId);
  }

  clearDraftId(res);
  cartService.clear(req);
  clearCookie(res, "discountCode");

  emitToSession(req.sessionID, "CART_UPDATED", { cartCount: 0 });

  return finishCartRequest(req, res, "/cart");
}

module.exports = {
  showCart,
  addToCart,
  updateCart,
  removeFromCart,
  applyCoupon,
  clearCart
};
