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
 * Normaliza y valida un identificador de producto antes de usarlo.
 *
 * - Si el valor viene vacío o con caracteres inválidos, responde como error 400.
 * - Si es numérico, lo convierte a número para un manejo consistente.
 * - Si es un slug/literal válido, lo deja normalizado en minúsculas.
 *
 * @param {string|number} id - Identificador ingresado por la petición.
 * @returns {string|number} Identificador normalizado.
 */
function normalizeId(id) {
    const rawValue = typeof id === "string" ? id.trim() : String(id ?? "").trim();

    if (rawValue === "") {
        const error = new Error("El ID del producto es obligatorio.");
        error.statusCode = 400;
        throw error;
    }

    if (/^\d+$/.test(rawValue)) {
        return Number(rawValue);
    }

    if (!/^[a-z0-9][a-z0-9-]*$/i.test(rawValue)) {
        const error = new Error("El ID del producto no es válido.");
        error.statusCode = 400;
        throw error;
    }

    return rawValue.toLowerCase();
}

/**
 * Busca un producto por su identificador.
 *
 * @param {string} id - Identificador del producto.
 * @returns {Object|undefined} Producto encontrado o undefined.
 */
function getById(id) {
    const normalizedId = normalizeId(id);
    return productModel.getById(normalizedId);
}

/**
 * Obtiene los productos de una categoría.
 * No distingue entre mayúsculas y minúsculas.
 *
 * @param {string} categoryName - Nombre de la categoría.
 * @returns {Array<Object>} Productos de esa categoría.
 */
function getByCategory(categoryName) {
    const products = getAll();

    // Preparamos el nombre recibido para compararlo.
    const normalizedCategory = categoryName.trim().toLowerCase();

    return products.filter((product) => {
        return (
            typeof product.category === "string" &&
            product.category.toLowerCase() === normalizedCategory
        );
    });
}

/**
 * Prepara los productos que se muestran en el inicio.
 * Si recibe una búsqueda, selecciona los productos coincidentes.
 *
 * @param {string} search - Texto ingresado en el buscador.
 * @returns {{
 *   products: Array<Object>,
 *   searchTerm: string,
 *   suggestedProducts: Array<Object>,
 *   topProducts: Array<Object>
 * }} Datos necesarios para mostrar el inicio.
 */
function getHomeData(search = "") {
    const products = getAll();

    // Normalizamos el texto para comparar sin distinguir mayúsculas.
    const searchTerm = search.trim().toLowerCase();

    const visibleProducts = products.filter((product) => {
        // Si no hay búsqueda, incluimos todos los productos.
        if (searchTerm === "") {
            return true;
        }

        // Unimos las palabras clave en un solo texto.
        const keywords = Array.isArray(product.keywords)
            ? product.keywords.join(" ")
            : "";

        // Reunimos los campos donde buscamos coincidencias.
        const searchableText = [
            product.name,
            product.subtitle,
            product.id,
            product.category,
            keywords
        ].join(" ").toLowerCase();

        return searchableText.includes(searchTerm);
    });

    return {
        products: visibleProducts,
        searchTerm,

        // Con búsqueda mostramos coincidencias; sin ella, los primeros cinco.
        suggestedProducts: searchTerm
            ? visibleProducts
            : products.slice(0, 5),

        // Conservamos la selección actual de esta sección.
        topProducts: products.slice(0, 10)
    };
}

/**
 * Selecciona productos al azar sin modificar el arreglo original.
 *
 * @param {Array<Object>} products - Productos candidatos.
 * @param {number} limit - Cantidad máxima que se devolverá.
 * @returns {Array<Object>} Productos seleccionados.
 */
function selectRandomProducts(products, limit) {
    // Copiamos el arreglo para no cambiar el orden del original.
    const shuffledProducts = [...products];

    // Mezclamos intercambiando posiciones.
    for (let i = shuffledProducts.length - 1; i > 0; i--) {
        const randomIndex = Math.floor(Math.random() * (i + 1));

        const temporaryProduct = shuffledProducts[i];
        shuffledProducts[i] = shuffledProducts[randomIndex];
        shuffledProducts[randomIndex] = temporaryProduct;
    }

    return shuffledProducts.slice(0, limit);
}

/**
 * Obtiene otros productos de la misma categoría.
 * Si hay más candidatos que el límite, selecciona algunos al azar.
 *
 * @param {Object} product - Producto consultado.
 * @param {number} limit - Cantidad máxima de relacionados.
 * @returns {Array<Object>} Productos relacionados.
 */
function getRelatedProducts(product, limit = 4) {
    if (!product || !product.category) {
        return [];
    }

    // Reutilizamos la consulta por categoría y excluimos el actual.
    const candidates = getByCategory(product.category).filter(
        (candidate) => candidate.id !== product.id
    );

    // Si hay pocos, mostramos todos los disponibles.
    if (candidates.length <= limit) {
        return candidates;
    }

    return selectRandomProducts(candidates, limit);
}

/**
 * Obtiene una selección aleatoria del catálogo.
 *
 * @param {number} limit - Cantidad máxima de productos.
 * @returns {Array<Object>} Productos seleccionados.
 */
function getRandomProducts(limit = 4) {
    return selectRandomProducts(getAll(), limit);
}

/**
 * Obtiene los datos necesarios para mostrar el detalle.
 * Si no se indica un ID, utiliza el primer producto del catálogo.
 *
 * @param {string} id - Identificador solicitado.
 * @returns {{
 *   product: Object|null,
 *   relatedProducts: Array<Object>
 * }} Producto y recomendaciones.
 */
function getProductPageData(id = "") {
    const product = id ? getById(id) : getAll()[0];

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

module.exports = {
    getAll,
    normalizeId,
    getById,
    getByCategory,
    getHomeData,
    getRelatedProducts,
    getRandomProducts,
    getProductPageData
};