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
 * Guarda una cuenta nueva con el rol consumer en la db.
 * @param {object} user - Datos de la cuenta.
 * @param {string} user.name - Nombre completo.
 * @param {string} user.email - Correo de la cuenta.
 * @param {string} user.passwordHash - Hash de la contraseña.
 * @returns {number} ID de la cuenta creada.
 */
function create({ name, email, passwordHash }) {
    const result = db.prepare(`
        INSERT INTO users (name, email, password_hash)
        VALUES (?, ?, ?)
    `).run(name, email, passwordHash);

    return result.lastInsertRowid;
}

module.exports = { findByEmail, create };