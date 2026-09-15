// Importamos el modelo para consultar productos.
const productModel = require("../models/productModel");

// Atiende la petición para mostrar la página de inicio y gestionar búsquedas.
function index(req, res) {
    const products = productModel.getAll();

    // Leo el texto enviado por la URL (ej: /?search=coca)
    const searchTerm = (req.query.search || "").trim().toLowerCase();
    
    // Filtro los productos si existe un término de búsqueda
    const visibleProducts = !searchTerm ? products : products.filter(product => {
        const keywords = Array.isArray(product.keyword) ? product.keyword.join(" ") : (product.keyword || "");
        const haystack = [
            product.name, 
            product.subtitle, 
            product.id, 
            product.category, 
            keywords
        ].join(" ").toLowerCase();

        return haystack.includes(searchTerm);
    });

    // "Los más pedidos" (User Story #7): Hasta 10 productos
    const topProducts = products.slice(0, 10);

    // Si el usuario buscó algo, mostramos los resultados filtrados. Si no, los primeros 5 sugeridos.
    const suggestedProducts = searchTerm ? visibleProducts : products.slice(0, 5);

    return res.render("layouts/main", {
        // Configuración de la estructura y el diseño.
        pageTitle: "MiEcommerce",
        pageStyles: ["/css/index.css"],
        bodyClass: "page-home",
        shellClass: "page-shell",

        // Ruta relativa al archivo layouts/main.ejs.
        contentView: "../pages/index",

        // Datos que necesita el contenido del inicio.
        products: visibleProducts,
        searchTerm,
        suggestedProducts,
        topProducts
    });
}

module.exports = { index };