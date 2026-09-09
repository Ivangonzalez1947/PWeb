// Importamos la función para leer una cookie.
const { getCookieValue } = require("./cookiesUtils");

// Importamos el modelo para consultar si el descuento existe.
const discountModel = require("../models/discountModel");

// Lee el código de descuento guardado en la cookie.
function readDiscountCode(req) {
  // Si no hay cookie, usamos un texto vacío.
  // Convertimos el código a mayúsculas para consultar el modelo.
  const code = (getCookieValue(req, "discountCode") || "").toUpperCase();

  // Devolvemos el código si tiene un descuento disponible.
  // De lo contrario, devolvemos un texto vacío.
  return discountModel.getPercentage(code) ? code : "";
}

// Guarda el código de descuento en una cookie.
function writeDiscountCode(res, code) {
  res.append(
    "Set-Cookie",
    `discountCode=${encodeURIComponent(code)}; Path=/; HttpOnly`
  );
}

module.exports = {
  readDiscountCode,
  writeDiscountCode
};