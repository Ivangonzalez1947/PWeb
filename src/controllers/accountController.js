const orderModel = require("../models/orderModel");

/**
 * Muestra el perfil del usuario y los pedidos de la persona autenticada.
 * @param {import("express").Request} req - Petición de la página de cuenta.
 * @param {import("express").Response} res - Respuesta con el perfil y sus pedidos.
 * @returns {void}
 */
function showAccount(req, res) {
    // Usuario de la sesión simulada, preparado por el middleware.
    const user = res.locals.currentUser;

    // Si no hay un usuario, redirigimos al login.
    if (!user) {
        return res.redirect("/login");
    }

    const orders = orderModel.findByUserId(user.id); // user.id viene de la sesión que Express cargó para esta petición.

    return res.render("layouts/main", {
        pageTitle: "MiEcommerce | Mi cuenta",
        pageStyles: ["/css/account.css"],
        bodyClass: "page-account",
        shellClass: "",
        contentView: "../pages/account",

        user,
        orders,

        // Máscara visual fija: no representa una contraseña almacenada.
        maskedPassword: "••••••••"
    });
}

module.exports = { showAccount };