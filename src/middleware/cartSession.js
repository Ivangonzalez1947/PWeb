const session = require("express-session");
const { randomBytes } = require("node:crypto");

// Generamos la clave utilizada para firmar la cookie de sesión.
const sessionSecret = randomBytes(32).toString("hex");

/**
 * Crea el middleware de sesión que utilizaremos para el carrito.
 * Los datos se almacenan en la memoria del servidor.
 *
 * @returns {Function} Middleware de sesión para Express.
 */
function createCartSession() {
  return session({
    name: "miecommerce.sid",    // Nombre de la cookie que identifica la sesión.
    secret: sessionSecret,      // Clave para firmar el identificador y detectar modificaciones.
    resave: false,              // Evita guardar nuevamente una sesión que no fue modificada, salvo el comportamiento propio del almacenamiento.
    saveUninitialized: false,   // Evita guardar una sesión nueva mientras no la modifiquemos
    cookie: {                   
      httpOnly: true,           // Impide leer la cookie mediante document.cookie.
      sameSite: "lax",          // Restringe el envío de la cookie en ciertas peticiones desde otros sitios.
      secure: false             // Permite utilizarla con nuestro localhost:3000
    }
  });
}

module.exports = createCartSession;