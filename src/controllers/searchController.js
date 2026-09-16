const productsService = require("../services/productsService");

/**
 * Muestra los productos cuyo nombre coincide parcialmente con la consulta.
 *
 * @param {import("express").Request} req - Petición recibida.
 * @param {import("express").Response} res - Respuesta al navegador.
 * @returns {void}
 */
function search(req, res) {
    const query = typeof req.query.query === "string"
        ? req.query.query.trim()
        : "";
    const products = productsService.searchByName(query);

    return res.render("layouts/main", {
        pageTitle: query
            ? `Resultados para "${query}" | MiEcommerce`
            : "Buscar productos | MiEcommerce",
        pageStyles: ["/css/category.css", "/css/product.css"],
        bodyClass: "page-category",
        shellClass: "page-shell",
        contentView: "../pages/categoryProducts",
        products,
        categoryName: query
            ? `Resultados para "${query}"`
            : "Buscar productos",
        isSearchPage: true,
        searchTerm: query
    });
}

module.exports = { search };
