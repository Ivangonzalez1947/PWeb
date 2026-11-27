const bcrypt = require('bcrypt');
const userModel = require('../models/userModel');
const jwt = require("jsonwebtoken");


/**
 * Valida los datos del registro y guarda la cuenta con la contraseña hasheada.
 * @param {object} data - Datos recibidos para el registro.
 * @param {string} data.name - Nombre completo.
 * @param {string} data.email - Correo ingresado.
 * @param {string} data.password - Contraseña ingresada.
 * @returns {Promise<number>} ID creado. Se rechaza con estado 400 si los datos
 * son inválidos o 409 si el correo ya está registrado.
 */
async function register({ name, email, password }) {
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = normalizeEmail(email);
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!cleanName || !emailPattern.test(cleanEmail) || typeof password !== 'string' || !password.trim()) {
        const error = new Error("Completá el nombre, un email válido y la contraseña.")
        error.status = 400;
        throw error;
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
        const error = new Error("La contraseña supera el máximo de 72 bytes.");
        error.status = 400;
        throw error;
    }
    
    // El factor de costo hace más lento cada intento de adivinar la contraseña.
    const passwordHash = await bcrypt.hash(password, 10); // Hasheo la contraseña con un salt de 10 rondas.

    try {
        return userModel.create({ name: cleanName, email: cleanEmail, passwordHash });
    } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') { // Si el email ya estaba registrado, lanzo un error específico para que el front lo pueda mostrar.
            const duplicateEmail = new Error("Ese email ya está registrado.");
            duplicateEmail.status = 409;
            throw duplicateEmail;
        }
        throw error; // Si no se pudo crear el usuario y no fue por un email duplicado, lanzo un error genérico.
    }
 }


/**
 * Comprueba las credenciales de una cuenta guardada en SQLite.
 * @param {object} credentials - Credenciales recibidas del cliente.
 * @param {string} credentials.email - Correo de la cuenta.
 * @param {string} credentials.password - Contraseña ingresada.
 * @returns {Promise<{id: number, name: string, email: string, role: string}>}
 * Datos de la cuenta autenticada. Rechaza con estado 401 si las credenciales fallan.
 */
async function authenticate({ email, password }) { 
    const cleanEmail = normalizeEmail(email);
    const validPasswordInput = typeof password === "string" && password.trim() !== "" && Buffer.byteLength(password, "utf8") <= 72;

    const user = cleanEmail && validPasswordInput
        ? userModel.findByEmail(cleanEmail)
        : undefined;
    
        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            const error = new Error("El Email o Contraseña es incorrecto.");
            error.status = 401;
            throw error;
        }
    
    // El hash queda dentro del servicio porque solo se necesita para verificar la contraseña.
    return { id: user.id, name: user.name, email: user.email, role: user.role};
}

/**
 * Valida las credenciales y emite un token de acceso.
 * @param {object} credentials - Credenciales de la cuenta.
 * @param {string} credentials.email - Correo ingresado.
 * @param {string} credentials.password - Contraseña ingresada.
 * @returns {Promise<string>} JWT firmado con una vigencia de 15 minutos.
 */
async function login(credentials) {
    const user = await authenticate(credentials);
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("Falta agregar JWT_SECRET para firmar.")
    }

    return jwt.sign({ role: user.role }, 
        secret,
        {
            algorithm: "HS256",
            subject: String(user.id),
            expiresIn: "15m"
        }
    );
}



 /**
 * Normaliza el formato del correo para el registro y el inicio de sesión.
 * @param {unknown} email - Valor recibido del cliente.
 * @returns {string} Correo normalizado o cadena vacía.
 */
function normalizeEmail(email) {
    return typeof email === "string" ? email.trim().toLowerCase() : "";
}

 module.exports = { register, authenticate, login };