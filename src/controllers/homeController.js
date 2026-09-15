const productsService = require("../services/productsService");

/**
 * Muestra el inicio con los productos preparados por el servicio.
 *
 * @param {import("express").Request} req - Petición recibida.
 * @param {import("express").Response} res - Respuesta al navegador.
 * @returns {void}
 */
function index(req, res) {
    // Aceptamos el parámetro de búsqueda cuando es un texto.
    const search = typeof req.query.search === "string"
        ? req.query.search
        : "";

    // Delegamos la búsqueda y selección de productos al servicio.
    const homeData = productsService.getHomeData(search);

    return res.render("layouts/main", {
        pageTitle: "MiEcommerce",
        pageStyles: ["/css/index.css"],
        bodyClass: "page-home",
        shellClass: "page-shell",
        contentView: "../pages/index",

        // Incorporamos los datos preparados por el servicio.
        ...homeData
    });
}

module.exports = { index };