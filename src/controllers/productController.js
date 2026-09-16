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
    const requestedId = typeof rawId === "string"
        ? rawId.trim()
        : "";
        
    // La ruta proporciona el ID y el servicio se encarga de validarlo.
    const pageData = productsService.getProductPageData(req.params.id);
    const { product } = pageData;

    // El controlador determina el estado HTTP de la respuesta.
    const statusCode = product ? 200 : 404;

    return res.status(statusCode).render("layouts/main", {
        pageTitle: product
            ? `${product.name} | MiEcommerce`
            : "Producto no encontrado | MiEcommerce",
        pageStyles: ["/css/product.css"],
        bodyClass: "page-product",
        shellClass: "page-shell",
        contentView: "../pages/product",

        ...pageData
    });
}

/**
 * Muestra el catálogo completo ordenado por precio.
 *
 * @param {import("express").Request} req - Petición recibida.
 * @param {import("express").Response} res - Respuesta al navegador.
 * @returns {void}
 */
function showProducts(req, res) {
    const requestedSort = typeof req.query.sort === "string"
        ? req.query.sort.toLowerCase()
        : "";
    const sort = requestedSort === "desc" ? "desc" : "asc";
    const products = productsService.getSortedByPrice(sort);

    return res.render("layouts/main", {
        pageTitle: "Productos | MiEcommerce",
        pageStyles: ["/css/index.css", "/css/category.css"],
        bodyClass: "page-category",
        shellClass: "page-shell",
        contentView: "../pages/categoryProducts",
        products,
        categoryName: "Todos los productos",
        sort
    });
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
    showProducts,
    showProductPage,
    getByCategory
};