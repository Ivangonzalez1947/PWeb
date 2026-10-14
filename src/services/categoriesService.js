// Consultamos las categorías mediante el modelo.
const categoryModel = require("../models/categoryModel");

/**
 * Crea un error con el estado HTTP que debe responder la API.
 *
 * @param {number} status - Código HTTP asociado al error.
 * @param {string} message - Mensaje para el cliente.
 * @returns {Error} Error con la propiedad status.
 */
function createError(status, message) {
    const error = new Error(message);
    error.status = status;

    return error;
}


/**
 * Valida el formato del ID y comprueba que la categoría exista.
 *
 * @param {number|string} value - ID recibido en la URL.
 * @returns {{id: number, name: string}} Categoría encontrada.
 * @throws {Error} Error 400 si el ID es inválido o 404 si no existe.
 */
function getById(value) {
    const text = typeof value === "string" ? value.trim() : "";
    const id = Number(text);

    if (!/^[0-9]+$/.test(text) || !Number.isSafeInteger(id) || id <= 0) {
        throw createError(400, "El identificador de la categoría no es válido.");
    }

    const category = categoryModel.getById(id);

    if (!category) {
        throw createError(404, "No encontramos esa categoría.");
    }

    return category;
}


/**
 * Valida el nombre recibido y comprueba que no esté repetido.
 *
 * @param {Object} data - Cuerpo JSON de la petición.
 * @param {number} [currentId] - Categoría que se está modificando, si hay una.
 * @returns {string} Nombre sin espacios sobrantes.
 * @throws {Error} Error 400 si el nombre es inválido o 409 si ya existe.
 */
function validateName(data, currentId) {
    const name = data !== null && typeof data === "object"
        ? data.name
        : undefined;

    if (typeof name !== "string" || name.trim() === "") {
        throw createError(400, "El nombre de la categoría es obligatorio.");
    }

    const cleanName = name.trim();
    const existing = categoryModel.getByName(cleanName);

    if (existing && existing.id !== currentId) {
        throw createError(409, "Ya existe una categoría con ese nombre.");
    }

    return cleanName;
}


/**
 * Obtiene todas las categorías.
 *
 * @returns {Array<{id: number, name: string}>} Categorías de la base de datos.
 */
function getAll() {
    return categoryModel.getAll();
}


/**
 * Valida los datos y crea una categoría nueva.
 *
 * @param {Object} data - Cuerpo JSON con el campo name.
 * @returns {{id: number, name: string}} Categoría creada.
 */
function create(data) {
    return categoryModel.create(validateName(data));
}


/**
 * Valida y actualiza una categoría existente.
 *
 * @param {number|string} id - Identificador de la categoría.
 * @param {Object} data - Cuerpo JSON con el campo name.
 * @returns {{id: number, name: string}} Categoría actualizada.
 * @throws {Error} Error 400, 404 o 409 según el problema detectado.
 */
function update(id, data) {
    const category = getById(id);

    return categoryModel.update(category.id, validateName(data, category.id));
}


/**
 * Elimina una categoría existente.
 *
 * @param {number|string} id - Identificador de la categoría.
 * @returns {{id: number, name: string}} Categoría eliminada.
 * @throws {Error} Error 400 o 404 si el ID es inválido o no existe.
 */
function remove(id) {
    const category = getById(id);

    categoryModel.remove(category.id);

    return category;
}


module.exports = {
    getAll,
    getById,
    create,
    update,
    remove
};
