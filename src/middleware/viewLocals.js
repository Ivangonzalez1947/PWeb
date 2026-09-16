// Modelos y funciones necesarios para preparar los datos de las vistas.
const productModel = require("../models/productModel");
const { readUser } = require("../utils/sessionUtils");
const cartService = require("../services/cartService");

// Prepara los datos compartidos durante cada petición.
function viewLocals(req, res, next) {
  const user = readUser(req);
  const cart = cartService.getCart(req);

  // Sumamos las cantidades para obtener el contador del header.
  const cartCount = cart.reduce(
    (sum, item) => sum + (item.quantity || 0),
    0
  );

  // Estos datos estarán disponibles en los controladores y las vistas.
  res.locals.currentUser = user;
  res.locals.cartCount = cartCount;
  res.locals.products = productModel.getAll();

  // Función compartida para mostrar importes con formato argentino.
  res.locals.formatPrice = (value) =>
    Number(value || 0).toLocaleString("es-AR");

  // Continuamos con el siguiente middleware o ruta.
  next();
}

// Exportamos directamente la función.
module.exports = viewLocals;