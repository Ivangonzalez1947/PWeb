const { writeUser } = require("../utils/sessionUtils"); // Para poder guardar el usuario en la cookie de sesión.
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
    const firstName = (req.body.firstname || "").trim();
    const lastName = (req.body.lastname || "").trim();
    const email = (req.body.email || "").trim();
    const password = (req.body.password || "").trim();

    // Si falta algun dato, muestro error
    if (!firstName || !lastName || !email || !password) {
        return res.render("pages/register", { error: "Completá nombre, apellido, email y contraseña."});
    }

    // Construimos el usuario con los datos reales del formulario.
    const user = {
        name: `${firstName} ${lastName}`,
        email,
        // Usamos la inicial del nombre y la del apellido.
        avatar: `${firstName[0]}${lastName[0]}`.toUpperCase()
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
