const userModel = require("../models/userModel")// Importo el modelo para consultar el usuario default

// Muestra la página de la cuenta del usuario.
function showAccount(req, res) {
    // Obtengo el usuario que preparó el middleware de app.js
    const user = res.locals.currentUser;

    // Si no hay una sesión, redirijo al login.
    if (!user) {
        return res.redirect("/login");
    }

    const defaultUser = userModel.getDefaultUser();

    // Genero un punto por cada caracter de la contraseña.
    // Esto solo modifica cómo se va a mostrar, no cifra la contraseña.
    const maskedPassword = (user.password || defaultUser.password).split("").map(() => "•").join("");

    // Muestro la cuenta con los datos que necesita la vista.
    return res.render("pages/account", {
        user,
        maskedPassword
    });
}

module.exports = {
    showAccount
}