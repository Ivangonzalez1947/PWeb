/**
 * Convierte un identificador a un número entero positivo.
 * Rechaza valores vacíos, letras, decimales y otros tipos de datos.
 *
 * @param {string|number} value - Identificador recibido.
 * @returns {number} Identificador normalizado.
 * @throws {Error} Error con estado 400 si el identificador es inválido.
 */
function normalizeId(value) {
  // Las URLs y los formularios normalmente envían strings.
  const text = typeof value === "string"
    ? value.trim()
    : typeof value === "number"
      ? String(value)
      : "";

  // Aceptamos solamente dígitos.
  const onlyDigits = /^[0-9]+$/.test(text);
  const id = Number(text);

  // El ID debe ser entero, positivo y representable sin perder precisión.
  if (!onlyDigits || !Number.isSafeInteger(id) || id <= 0) {
    const error = new Error("El identificador del producto no es válido.");
    error.status = 400;
    throw error;
  }

  return id;
}

module.exports = normalizeId;