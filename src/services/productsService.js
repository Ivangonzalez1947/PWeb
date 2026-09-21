// Consultamos el catálogo mediante el modelo existente.
const productModel = require("../models/productModel");

/**
 * Obtiene todos los productos del catálogo.
 *
 * @returns {Array<Object>} Productos del catálogo.
 */
function getAll() {
    return productModel.getAll();
}

/**
 * Solicita al modelo los productos ordenados por precio.
 */
function getSortedByPrice(direction) {
    return productModel.getSortedByPrice(direction);
}

/**
 * Solicita al modelo los productos cuyo nombre coincide.
 */
function searchByName(query = "") {
    return productModel.searchByName(query);
}

/**
 * Busca un producto por su identificador.
 *
 * @param {string} id - Identificador del producto.
 * @returns {Object|undefined} Producto encontrado o undefined.
 */
function getById(id) {
    return productModel.getById(id);
}

/**
 * Solicita al modelo los productos de una categoría.
 */
function getByCategory(categoryName) {
    return productModel.getByCategory(categoryName);
}

/**
 * Prepara los datos del inicio con productos consultados desde SQLite.
 */
function getHomeData(search = "", sort = "") {
    const searchTerm = search.trim().toLowerCase();

    // SQLite realiza la búsqueda y el ordenamiento.
    const products = productModel.getForHome(searchTerm, sort);

    return {
        products,
        searchTerm,

        // Con búsqueda mostramos las coincidencias.
        // Sin búsqueda conservamos los primeros cinco productos.
        suggestedProducts: searchTerm
            ? products
            : products.slice(0, 5),

        // Conservamos la selección aleatoria del catálogo.
        topProducts: getRandomProducts(10),
        sort
    };
}


/**
 * Solicita al modelo otros productos de la misma categoría.
 */
function getRelatedProducts(product, limit = 4) {
    if (!product) {
        return [];
    }

    return productModel.getRelatedProducts(product.id, limit);
}

/**
 * Solicita al modelo una selección aleatoria de productos.
 */
function getRandomProducts(limit = 4) {
    return productModel.getRandomProducts(limit);
}

/**
 * Obtiene el producto solicitado y sus recomendaciones.
 *
 * @param {string|number} id - Identificador solicitado.
 * @returns {{product: Object|null, relatedProducts: Array<Object>}}
 */
function getProductPageData(id) {
  // getById valida el identificador mediante el modelo.
  const product = getById(id);

  if (!product) {
    return {
      product: null,
      relatedProducts: getRandomProducts()
    };
  }

  return {
    product,
    relatedProducts: getRelatedProducts(product)
  };
}

/**
 * Busca por nombre, subtítulo, ID, categoría y palabras clave.
 */
function searchProducts(query = "") {
    // Una búsqueda vacía no devuelve resultados.
    if (!query.trim()) {
        return [];
    }

    return productModel.getForHome(query);
}


module.exports = {
    getAll,
    getSortedByPrice,
    searchByName,
    getById,
    getByCategory,
    getHomeData,
    getRelatedProducts,
    getRandomProducts,
    getProductPageData,
    searchProducts
};