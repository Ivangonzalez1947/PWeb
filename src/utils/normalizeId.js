const db = require("../../db/database");

// Consultamos únicamente si existe el ID.
const findProduct = db.prepare(`
    SELECT id
    FROM products
    WHERE id = ?
`);

/**
 * Valida el formato y la existencia de un ID de producto.
 * Devuelve el ID como número.
 * Genera un error 400 si es inválido o 404 si no existe.
 */
function normalizeId(value) {
    const text = typeof value === "string"
        ? value.trim()
        : typeof value === "number"
            ? String(value)
            : "";

    const onlyDigits = /^[0-9]+$/.test(text);
    const id = Number(text);

    // Primero validamos el formato, sin consultar la base.
    if (!onlyDigits || !Number.isSafeInteger(id) || id <= 0) {
        const error = new Error(
            "El identificador del producto no es válido."
        );
        error.status = 400;
        throw error;
    }

    // Después comprobamos que el producto exista en SQLite.
    if (!findProduct.get(id)) {
        const error = new Error("No encontramos ese producto.");
        error.status = 404;
        throw error;
    }

    return id;
}

module.exports = normalizeId;