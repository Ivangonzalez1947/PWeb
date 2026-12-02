const { clearCookie } = require("../utils/cookiesUtils")
const { clearDraftId } = require("../utils/checkoutDraftUtils");
const authService = require("../services/authService"); // Para poder usar la función de login y registro de usuarios.

// Muestra src/views/pages/register.ejs
function showRegister(req, res) {
    res.render("pages/register", {
        error: null // Significa que no hay mensaje de error para mostrar al abrir el formulario.
    });
}

/**
 * Muestra el formulario de login y el aviso si se intentó agregar un producto.
 * @param {import("express").Request} req - Petición que puede incluir el motivo.
 * @param {import("express").Response} res - Respuesta que muestra el formulario.
 * @returns {void}
 */
function showLogin(req, res) {
    const notice = req.query.motivo === "agregar-producto"
        ? "Para agregar un producto, debes iniciar sesión"
        : null;

    res.render("pages/login", { error: null, notice });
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


/**
 * Verifica las credenciales y guarda la identidad en la sesión de EJS.
 * @param {import("express").Request} req - Petición con el correo y la contraseña.
 * @param {import("express").Response} res - Respuesta del formulario.
 * @param {import("express").NextFunction} next - Delega errores internos a Express.
 */
async function login(req, res, next) {
    const { email, password } = req.body ?? {};

    try {
        const user = await authService.authenticate( { email, password });
        const cart = req.session.cart;
        const avatar = user.name.split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")
            .toUpperCase();

        // Renovamos el ID de sesión al autenticar y conservamos el carrito.
        req.session.regenerate((error) => {
            if (error) return next(error);

            req.session.cart = cart;
            req.session.user = { ...user, avatar };

            req.session.save((saveError) => {
                return res.redirect(303, "/");
            });
        });
    } catch (error) {
        if (error.status === 401) {
            return res.status(401).render("pages/login", {
                error: "El correo o la contraseña son incorrectos."
            });
        }
        return next(error);
    }
}


async function logout(req, res, next) {
    req.session.destroy((error) => {
        if (error) return next(error);
        
        clearCookie(res, "miecommerce.sid");
        clearCookie(res, "sessionuser");
        // El borrador y el cupón del checkout se guardan fuera de la sesión.
        clearDraftId(res); // borra el identificador que usa el navegador para recuperar el borrador.
        clearCookie(res, "discountCode"); // elimina el cupón. Las dos se ejecutan dentro del bloque donde Express ya confirmó que destruyó la sesión.

        return res.redirect(303, "/");
    });
}

module.exports = {
  showRegister,
  showLogin,
  register,
  login,
  logout
};
