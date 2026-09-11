// Importamos el modelo para consultar productos.
// ".." permite subir desde controllers hasta src.
const productModel = require("../models/productModel");

// Atiende la petición para mostrar la página de inicio.
function index(req, res) {

    // Obtengo los productos desde el modelo.
    const products = productModel.getAll();

    // Leo el texto enviado por la URL, por ejemplo: /?search=coca
    // Si no hay busqueda, el valor por defecto es una cadena vacía.
    const searchTerm = (req.query.search || "").trim().toLowerCase();
    
    // Creamos la lista con solo los primeros 5 productos para "Te puede interesar".
    const suggestedProducts = products.slice(0, 5);
    
    // NUEVO: Seleccionamos hasta 10 productos para "Los más pedidos" (User Story #7).
    const topProducts = products.slice(0, 10);
    
    // Si no hay búsqueda, muestro todos los productos.
    // Si hay búsqueda, conservo los q coinciden.
    const visibleProducts = !searchTerm ? products : products.filter(product => {
        // Uno los datos del producto en un texto para buscar en él.
        const haystack = [product.name, product.subtitle, product.id, ...(product.keyword || [])].join(" ").toLowerCase();

        return haystack.includes(searchTerm);
    });

    // Agregamos topProducts junto con lo demás para que la vista lo reconozca.
    res.render("pages/index", { 
        products: visibleProducts, 
        searchTerm, 
        suggestedProducts, 
        topProducts 
    });
}

// Exporto la función para poder conectarla con una ruta.
module.exports = { index };