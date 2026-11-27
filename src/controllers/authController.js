const { writeUser } = require("../utils/sessionUtils"); // Para poder guardar el usuario en la cookie de sesión.
const { clearCookie } = require("../utils/cookiesUtils")
const authService = require("../services/authService"); // Para poder usar la función de login y registro de usuarios.

// Muestra src/views/pages/register.ejs
function showRegister(req, res) {
    res.render("pages/register", {
        error: null // Significa que no hay mensaje de error para mostrar al abrir el formulario.
    });
}

// Muestra src/views/pages/login.ejs
function showLogin(req, res) {
    res.render("pages/login", {
        error: null
    });
}

/**
 * Procesa el formulario de registro y redirige al login al crear la cuenta.
 * @param {import("express").Request} req - Petición con los datos del formulario.
 * @param {import("express").Response} res - Respuesta que recibe el navegador.
 * @param {import("express").NextFunction} next - Delega errores inesperados a Express.
 */
async function register(req, res, next) {
    const { firstname, lastname, email, password } = req.body || {};
    const firstName = typeof firstname === 'string' ? firstname.trim() : '';
    const lastName = typeof lastname === 'string' ? lastname.trim() : '';

    if (!firstName || !lastName) {
        return res.status(400).render("pages/register", {
            error: "Tenés que completar tu nombre y apellido."
        });
    }

    try { 
        await authService.register({
            name: `${firstName} ${lastName}`,
            email,
            password
        });
        return res.redirect(303, "/login");
    } catch (error) {
        if (error.status === 400 || error.status === 409) {
            return res.status(error.status).render("pages/register", {
                error: error.message
            });
        }

        return next(error);
    }
}

/* Procesa los datos enviados desde el formulario de login. */
function login(req, res) {
    
    const username = (req.body.username || req.body.user || "").trim();
    const password = (req.body.password || "").trim();

    // Si hace falta algun dato, muestro error.
    if (!username || !password) {
        return res.render("pages/login", {
            error: "Completá tu usuario y contraseña"
        });
    }

    // Creo el usuario de la sesión simulada
    const user = {
        name: username,
        email: `${username.toLowerCase().replace(/\s+/g, ".")}@miecommerce.com`,
        avatar: username
            .split(/\s+/)
            .map((part) => part[0])
            .slice(0, 2)
            .join("")
            .toUpperCase()
    };

    // Guardo el usuario en la cookie de sesión.
    writeUser(res, user)

    // Redirijo al inicio
    return res.redirect("/")
}

// Cerrar sesión del usuario
function logout(req, res) {
    // Le digo al navegador que elimine la cookie de sesión.
    clearCookie(res, "sessionUser");

    // Redirijo al inicio
    return res.redirect("/")
}


module.exports = {
  showRegister,
  showLogin,
  register,
  login,
  logout
};
