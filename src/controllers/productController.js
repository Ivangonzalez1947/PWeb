// Importo el modelo para consultar los productos.
const productModel = require("../models/productModel");

// Atiendo la petición para mostrar el detalle de un producto.
function showProductPage(req, res) {
    // Busco el ID en la ruta o en los parámetros de consulta.
    // como por ejemplo: /product/jack-daniels o /product?id=jack-daniels
    const requestedId = (req.params.id || req.query.id || "").trim();

    // Si hay un ID, busco ese producto.
    // Si no hay un ID, uso el primero de la lista.
    const product = requestedId 
    ? productModel.getById(requestedId)
    : productModel.getAll()[0];

    // Si el producto no existe, conservo el estado HTTP 404.
    if (!product) {
        return res.status(404).render("layouts/main", {
            pageTitle: "Producto no encontrado | MiEcommerce",
            pageStyles: ["/css/product.css"],
            bodyClass: "page-product",
            shellClass: "page-shell",
            contentView: "../pages/product",

            product: null,
            relatedProducts: productModel.getRandomProducts()
        });
    }

    // Muestro el detalle dentro del layout compartido.
    return res.render("layouts/main", {
        pageTitle: `${product.name} | MiEcommerce`,
        pageStyles: ["/css/product.css"],
        bodyClass: "page-product",
        shellClass: "page-shell",
        contentView: "../pages/product",

        product,
        relatedProducts: productModel.getRelatedProducts(product)
    });

}

// Atiendo la petición para filtrar productos por categoría.
function getByCategory(req, res) {
    const { categoryName } = req.params;
    const allProducts = productModel.getAll();

    // Filtramos comparando en minúsculas para evitar errores
    const filteredProducts = allProducts.filter(
        (product) => product.category && product.category.toLowerCase() === categoryName.toLowerCase()
    );

    return res.render("layouts/main", {
    // Configuración visual de la página.
    pageTitle: `Categoría: ${categoryName} | MiEcommerce`,
    pageStyles: [
        "/css/product.css",
        "/css/category.css"
    ],
    bodyClass: "page-category",
    shellClass: "page-shell",
    contentView: "../pages/categoryProducts",

    // Datos para mostrar la categoría y sus productos.
    products: filteredProducts,
    categoryName
    });
}

// Exporto las funciones para conectarlas a las rutas.
module.exports = {
    showProductPage,
    getByCategory
};