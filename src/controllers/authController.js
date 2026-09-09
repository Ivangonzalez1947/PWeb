const { writeUser } = require("../utils/sessionUtils"); // Para poder guardar el usuario en la cookie de sesión.
const userModel = require("../models/userModel") // Consultar datos del usuario predeterminado.
const { clearCookie } = require("../utils/cookiesUtils")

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

// Para poder procesar los datos enviados desde el formulario de registro.
function register(req, res) {
    // Leo los campos del formulario y quito los espacios de los extremos.
    const email = (req.body.email || "").trim();
    const password = (req.body.password || "").trim();

    // Si falta algun dato, muestro error
    if (!email || !password) {
        return res.render("pages/register", {
            error: "Completá email y contraseña!"
        });
    } 

    // Genero un nombre a partir de la parte anterior al @.
    // Reemplazo puntos y guiones por espacios.
    const username = email.split("@")[0].replace(/[._-]+/g, "").trim() || "Usuario";

    // Construyo el usuario de la sesión simulada.
    const user = {
        name: username,
        email,
        password,
        // Obtengo hasta dos iniciales para el avatar.
        avatar: username.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase() || "U"
    };

    // Guardo el usuario en una cookie.
    writeUser(res, user);

    // Redirigo al inicio.
    return res.redirect("/");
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

    // Consulto al modelo los datos que voy a usar como base
    const defaultUser = userModel.getDefaultUser();

    // Creo el usuario de la sesión simulada
    const user = {
        ...defaultUser, name: username || defaultUser.name,

        // Genero hasta dos iniciales para el avatar.
        avatar: (username || defaultUser.name).split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase() || "AG",
        password: password || defaultUser.password,
        // Genero el email simulado a partir del nombre ingresado.
        email: `${(username || "ana").toLowerCase().replace(/\s+/g, ".")}@miecommerce.com`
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
