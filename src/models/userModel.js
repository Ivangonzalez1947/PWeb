const db = require("../../db/database");


/**
 * Busca una cuenta por email para validar el registro o el inicio de sesión.
 * @param {string} email - Correo de la cuenta.
 * @returns {object|undefined} La cuenta encontrada, incluido su hash, o undefined.
 */
function findByEmail(email) {
    return db.prepare(`
        SELECT id, name, email, password_hash, role
        FROM users
        WHERE email = ?
    `).get(email);
}

/**
 * Busca una cuenta por su ID para completar los datos de una persona ya autenticada.
 * @param {number} id - ID de la cuenta.
 * @returns {object|undefined} La cuenta encontrada (sin el hash) o undefined.
 */
function findById(id) {
    return db.prepare(`
        SELECT id, name, email, role
        FROM users
        WHERE id = ?
    `).get(id);
}

/**
 * Guarda una cuenta nueva en la db. Si no se indica otro rol, queda como consumer.
 * @param {object} user - Datos de la cuenta.
 * @param {string} user.name - Nombre completo.
 * @param {string} user.email - Correo de la cuenta.
 * @param {string} user.passwordHash - Hash de la contraseña.
 * @param {"consumer"|"admin"} [user.role="consumer"] - Rol de la cuenta.
 * @returns {number} ID de la cuenta creada.
 */
function create({ name, email, passwordHash, role = "consumer" }) {
    const result = db.prepare(`
        INSERT INTO users (name, email, password_hash, role)
        VALUES (?, ?, ?, ?)
    `).run(name, email, passwordHash, role);

    return result.lastInsertRowid;
}

module.exports = { findByEmail, findById, create };