const statsService = require("../services/statsService");


/**
 * Muestra el resumen del catálogo en Administración.
 * @param {import("express").Request} req - Petición a la página.
 * @param {import("express").Response} res - Respuesta con la vista.
 * @returns {void}
 */
function showAdmin(req, res) {
    const stats = statsService.getStats();

    res.set("Cache-Control", "no-store");   // Cache-Control: no-store para que no se guarde la página en el historial del navegador.
                                            // y cada vez que se acceda a la página se recargue la información de la base de datos.

    return res.render("layouts/main", {
        pageTitle: "MiEcommerce | Administración",
        pageStyles: ["/css/account.css"],
        bodyClass: "page-admin",
        shellClass: "",
        contentView: "../pages/admin",
        ...stats
    });
}

module.exports = { showAdmin };
