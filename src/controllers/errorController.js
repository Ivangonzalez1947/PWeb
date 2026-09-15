/**
 * Muestra la página general de recurso no encontrado.
 *
 * @param {import("express").Request} req - Petición recibida.
 * @param {import("express").Response} res - Respuesta al navegador.
 * @returns {void}
 */
function notFound(req, res) {
    return res.status(404).render("layouts/main", {
        pageTitle: "MiEcommerce | Página no encontrada",
        pageStyles: ["/css/404.css"],
        bodyClass: "page-not-found",
        shellClass: "",
        contentView: "../pages/404"
    });
}

module.exports = {
    notFound
}