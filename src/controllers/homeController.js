// Importamos el modelo para consultar productos.
// ".." permite subir desde controllers hasta src.
const productModel = require("../models/productModel");

// Importo el controlador de la página de inicio para poder usarlo en la ruta.
const homeController = require("./homeController");

// Atiende la petición para mostrar la página de inicio.
function index(req, res) {

    // Obtengo los productos desde el modelo.
    const products = productModel.getAll();

    // Leo el texto enviado por la URL, por ejemplo: /?search=coca
    // Si no hay busqueda, el valor por defecto es una cadena vacía.
    const searchTerm = (req.query.search || "").trim().toLowerCase();
    
    // Si no hay búsqueda, muestro todos los productos.
    // Si hay búsqueda, conservo los q coinciden.
    const visibleProducts = !searchTerm ? products : products.filter(product => {
        // Uno los datos del producto en un texto para buscar en él.
        const haystack = [product.name, product.subtitle, product.id, ...(product.keyword || [])].join(" ").toLowerCase();

        return haystack.includes(searchTerm);
    });

    // Renderizo la vista de inicio, enviando los productos visibles.
    res.render("pages/index", { products: visibleProducts, searchTerm });
}

// Exporto la función para poder conectarla con una ruta.
module.exports = { index };