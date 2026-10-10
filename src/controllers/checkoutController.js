// Modelo que calcula el resumen del carrito.
const cartService = require("../services/cartService");
// Permite eliminar las cookies del carrito y del descuento.
const { clearCookie } = require("../utils/cookiesUtils");
// Modelo que guarda y recupera los borradores desde SQLite.
const checkoutDraftModel = require("../models/checkoutDraftModel");
// Funciones que identifican el borrador mediante una cookie.
const { readDraftId, createDraftId, clearDraftId } = require("../utils/checkoutDraftUtils");
// Funciones que leen las cookies del carrito y del descuento.
const { readDiscountCode, writeDiscountCode } = require("../utils/discountUtils");
const { emitToSession, EVENTS } = require("../services/eventService");


/**
 * Guarda un borrador del carrito y muestra el checkout.
 * Si no hay productos válidos, redirige al carrito.
 * @param {import("express").Request} req - Petición recibida.
 * @param {import("express").Response} res - Respuesta al navegador.
 * @returns {void}
 */
function showCheckout(req, res) {
  // Leo el estado actual del carrito y del descuento.
  let cart = cartService.getCart(req);
  let couponCode = readDiscountCode(req);

  // Si el carrito está vacío, intento recuperar el borrador.
  if (cart.length === 0) {
    const savedDraftId = readDraftId(req);

    const savedDraft = savedDraftId ? checkoutDraftModel.getById(savedDraftId) : undefined;

    if (savedDraft) {
      // Recupero los productos y el cupón del borrador almacenado en SQLite.
      cart = savedDraft.cart;

      couponCode = savedDraft.couponCode || "";

      // Restauro el carrito en la sesión actual.
      cartService.replaceCart(req, cart);

      // Restauro también la cookie del descuento.
      if (couponCode) {
        writeDiscountCode(res, couponCode);
      } else {
        clearCookie(res, "discountCode");
      }

      // Actualizo el contador del header para esta respuesta.
      res.locals.cartCount = cart.reduce((total, item) => total + item.quantity, 0);

      // Notificamos la recuperación después de guardar la sesión.
      res.once("finish", () => {
        emitToSession(req.sessionID, EVENTS.CART_UPDATED, {
            cartCount: res.locals.cartCount
        });
     });
    }
  }

  // Calculamos el mismo resumen que utiliza la página del carrito.
  const summary = cartService.getSummary(req, couponCode);

  // Si no hay productos válidos, volvemos al carrito.
  if (!summary.cartItems.length) {
    return res.redirect("/cart");
  }

  // Leo el ID que envío el navegador.
  let draftId = readDraftId(req);

  // Busco si corresponde a un borrador existente.
  const existingDraft = draftId ? checkoutDraftModel.getById(draftId) : undefined;

  // Si no existe un borrador, genero un ID nuevo.
  if (!existingDraft) {
    draftId = createDraftId(res);
  }

  // Guardo la selección actual y el código de descuento.
  checkoutDraftModel.save(draftId, cart, couponCode);

    return res.render("layouts/main", {
      // Configuración visual del checkout.
      pageTitle: "MiEcommerce | Pago",
      pageStyles: ["/css/checkout.css"],
      bodyClass: "page-checkout",
      shellClass: "",
      contentView: "../pages/checkout",

    // Productos e importes calculados para esta compra.
    ...summary
  });
}


/**
 * Finaliza la compra simulada y elimina su borrador y descuento.
 * Vacía el carrito y notifica a las pestañas de la misma sesión
 * cuando termina la respuesta HTTP.
 * @param {import("express").Request} req - Petición con la sesión del carrito.
 * @param {import("express").Response} res - Respuesta para redirigir y programar el aviso.
 * @returns {void}
 */
function processCheckout(req, res) {
  // Leemos el carrito actual.
  const cart = cartService.getCart(req);

  // Si está vacío, volvemos al carrito.
  if (!cart.length) {
    return res.redirect("/cart");
  }

  // Obtengo el identificador del borrador de este navegador.
  const draftId = readDraftId(req);

  // Elimino el borrador de SQLite si tenemos un identificador.
  if (draftId) {
    checkoutDraftModel.remove(draftId);
  }

  // Quito del navegador el identificador del borrador tesrminado.
  clearDraftId(res);

  // Vaciamos el carrito almacenado en la sesión y quitamos el descuento del navegador.
  cartService.clear(req);
  clearCookie(res, "discountCode");

  // Avisamos caundo la respuesta termina y la sesión ya fue guardada.
  res.once("finish", () => {                          // registra una función que se va a ejecutar una sola vez, cuando termine la respuesta.
    emitToSession(req.sessionID, EVENTS.CART_UPDATED, {    // Dentro enviamos CART_UPDATED a las conexiones de esa sesión.
      cartCount: 0
    });
  });

  // Redirigimos a la página de confirmación.
  return res.redirect("/order-success");
}

  /**
   * Muestra la confirmación de la compra simulada
   * dentro del layout compartido.
   *
   * @param {import("express").Request} req - Petición recibida.
   * @param {import("express").Response} res - Respuesta al navegador.
   * @returns {void}
   */
  
  function showOrderSuccess(req, res) {
    return res.render("layouts/main", {
      pageTitle: "MiEcommerce | Compra confirmada",
      pageStyles: ["/css/order-success.css"],
      bodyClass: "page-order-success",
      shellClass: "",
      contentView: "../pages/order-success"
    });
  }

module.exports = {
  showCheckout,
  processCheckout,
  showOrderSuccess
};