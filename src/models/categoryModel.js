// Reutilizamos la conexión compartida a SQLite.
const db = require("../../db/database");

const selectAll = db.prepare(`
    SELECT id, name
    FROM categories
    ORDER BY id
`);

const selectById = db.prepare(`
    SELECT id, name
    FROM categories
    WHERE id = ?
`);

// Las rutas del sitio buscan categorías sin distinguir mayúsculas.
const selectByName = db.prepare(`
    SELECT id, name
    FROM categories
    WHERE name = ? COLLATE NOCASE
`);

const insertCategory = db.prepare(`
    INSERT INTO categories (name)
    VALUES (?)
`);

const updateCategory = db.prepare(`
    UPDATE categories
    SET name = ?
    WHERE id = ?
`);

const deleteCategory = db.prepare(`
    DELETE FROM categories
    WHERE id = ?
`);


/**
 * Obtiene todas las categorías desde SQLite.
 *
 * @returns {Array<{id: number, name: string}>} Categorías ordenadas por ID.
 */
function getAll() {
    return selectAll.all();
}


/**
 * Busca una categoría por su identificador.
 *
 * @param {number} id - Identificador numérico de la categoría.
 * @returns {{id: number, name: string}|undefined} Categoría o undefined.
 */
function getById(id) {
    return selectById.get(id);
}


/**
 * Busca una categoría por nombre, sin distinguir mayúsculas.
 *
 * @param {string} name - Nombre de la categoría.
 * @returns {{id: number, name: string}|undefined} Categoría o undefined.
 */
function getByName(name) {
    return selectByName.get(name);
}


/**
 * Inserta una categoría nueva en SQLite.
 *
 * @param {string} name - Nombre ya validado por el servicio.
 * @returns {{id: number, name: string}} Categoría creada con su ID.
 */
function create(name) {
    const result = insertCategory.run(name);

    return getById(result.lastInsertRowid);
}


/**
 * Cambia el nombre de una categoría existente.
 *
 * @param {number} id - Identificador de la categoría.
 * @param {string} name - Nuevo nombre ya validado.
 * @returns {{id: number, name: string}} Categoría actualizada.
 */
function update(id, name) {
    updateCategory.run(name, id);

    return getById(id);
}


/**
 * Elimina una categoría de SQLite.
 *
 * @param {number} id - Identificador de la categoría.
 * @returns {boolean} true si se eliminó la categoría, false si no existía.
 */
function remove(id) {
    const result = deleteCategory.run(id);

    return result.changes > 0;
}


module.exports = {
    getAll,
    getById,
    getByName,
    create,
    update,
    remove
};
