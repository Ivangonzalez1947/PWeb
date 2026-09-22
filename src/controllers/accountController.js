// Muestra la página de la cuenta del usuario.
function showAccount(req, res) {
    // Usuario de la sesión simulada, preparado por el middleware.
    const user = res.locals.currentUser;

    // Si no hay un usuario, redirigimos al login.
    if (!user) {
        return res.redirect("/login");
    }

    return res.render("layouts/main", {
        pageTitle: "MiEcommerce | Mi cuenta",
        pageStyles: ["/css/account.css"],
        bodyClass: "page-account",
        shellClass: "",
        contentView: "../pages/account",

        user,

        // Máscara visual fija: no representa una contraseña almacenada.
        maskedPassword: "••••••••"
    });
}

module.exports = {
    showAccount
};