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
 * Valida los datos obligatorios de un producto.
 *
 * @param {Object} data - Datos del producto.
 * @throws {Error} Error 400 si los datos son inválidos.
 */
function validateProduct(data) {
    const validText = (value) =>
        typeof value === "string" && value.trim() !== "";

    const validArray = (value) =>
        Array.isArray(value) &&
        value.every((item) => validText(item));

    const isValid =
        data !== null &&
        typeof data === "object" &&
        validText(data.name) &&
        validText(data.subtitle) &&
        Number.isSafeInteger(data.category_id) &&
        data.category_id > 0 &&
        typeof data.price === "number" &&
        Number.isFinite(data.price) &&
        data.price >= 0 &&
        Number.isSafeInteger(data.stock) &&
        data.stock >= 0 &&
        validText(data.image) &&
        validArray(data.images) &&
        validArray(data.description) &&
        validArray(data.keywords);

    if (!isValid) {
        const error = new Error("Los datos del producto son inválidos.");
        error.status = 400;
        throw error;
    }
}


/**
 * Valida los datos y crea un producto nuevo.
 *
 * @param {Object} data - Datos del producto.
 * @returns {Object} Producto creado.
 */
function create(data) {
    validateProduct(data);

    return productModel.create(data);
}


/**
 * Valida y actualiza un producto existente.
 *
 * @param {number|string} id - Identificador del producto.
 * @param {Object} data - Nuevos datos del producto.
 * @returns {Object} Producto actualizado.
 * @throws {Error} Error 400 o 404 si el ID es inválido o no existe.
 */
function update(id, data) {
    // Comprueba que el producto existe y obtiene su ID normalizado.
    const product = productModel.getById(id);

    // Valida los nuevos datos antes de modificar SQLite.
    validateProduct(data);

    // Actualiza el producto utilizando su ID numérico.
    return productModel.update(product.id, data);
}


/**
 * Elimina un producto existente mediante su ID.
 *
 * @param {number|string} id - Identificador del producto.
 * @returns {boolean} true si el producto fue eliminado.
 * @throws {Error} Error 400 o 404 si el ID es inválido o no existe.
 */
function remove(id) {
    // Valida el ID y comprueba que el producto exista.
    const product = productModel.getById(id);

    // Elimina el producto utilizando su ID numérico.
    return productModel.remove(product.id);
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
 * Si el ID es inválido o no existe, la validación lanza un error.
 */
function getProductPageData(id) {
    const product = getById(id);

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
    create,
    update,
    getByCategory,
    getHomeData,
    getRelatedProducts,
    getRandomProducts,
    getProductPageData,
    searchProducts,
    remove
};