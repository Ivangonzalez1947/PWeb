const productsService = require("../services/productsService");


/**
 * Muestra el detalle del producto o responde con estado 404.
 *
 * @param {import("express").Request} req - Petición recibida.
 * @param {import("express").Response} res - Respuesta al navegador.
 * @returns {void}
 */
function showProductPage(req, res) {
    // Leemos el identificador enviado en la petición.
    const rawId = req.params.id || req.query.id || "";

    try {
        const requestedId = productsService.normalizeId(rawId);

        // El servicio obtiene el producto y sus recomendaciones.
        const pageData = productsService.getProductPageData(requestedId);
        const { product } = pageData;

        // El controlador determina el estado HTTP de la respuesta.
        const statusCode = product ? 200 : 404;

        if (!product) {
            return res.status(404).render("layouts/main", {
                pageTitle: "Producto no encontrado | MiEcommerce",
                pageStyles: ["/css/product.css"],
                bodyClass: "page-product",
                shellClass: "page-shell",
                contentView: "../pages/product",
                ...pageData,
                product: null,
                relatedProducts: pageData.relatedProducts || []
            });
        }

        return res.status(statusCode).render("layouts/main", {
            pageTitle: `${product.name} | MiEcommerce`,
            pageStyles: ["/css/product.css"],
            bodyClass: "page-product",
            shellClass: "page-shell",
            contentView: "../pages/product",

            ...pageData
        });
    } catch (error) {
        if (error && error.statusCode === 400) {
            return res.status(400).send("ID de producto inválido");
        }

        return res.status(500).send("Error interno al consultar el producto");
    }
}
    /**
     * Muestra los productos de la categoría indicada en la URL.
     *
     * @param {import("express").Request} req - Petición recibida.
     * @param {import("express").Response} res - Respuesta al navegador.
     * @returns {void}
     */
    function getByCategory(req, res) {
        // Leemos la categoría enviada en la dirección.
        const { categoryName } = req.params;

        // El servicio selecciona los productos correspondientes.
        const filteredProducts =
            productsService.getByCategory(categoryName);

        // El controlador prepara la respuesta con el layout compartido.
        return res.render("layouts/main", {
            pageTitle: `Categoría: ${categoryName} | MiEcommerce`,
            pageStyles: [
                "/css/product.css",
                "/css/category.css"
            ],
            bodyClass: "page-category",
            shellClass: "page-shell",
            contentView: "../pages/categoryProducts",

            products: filteredProducts,
            categoryName
        });
    }

// Exporto las funciones para conectarlas a las rutas.
module.exports = {
    showProductPage,
    getByCategory
};