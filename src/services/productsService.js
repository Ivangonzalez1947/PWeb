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
 * Ordena una copia del catálogo por precio.
 *
 * @param {string} direction - Dirección del orden: "asc" o "desc".
 * @returns {Array<Object>} Productos ordenados por precio.
 */
function getSortedByPrice(direction) {
    const products = getAll();
    const multiplier = direction === "desc" ? -1 : 1;

    return products.sort((firstProduct, secondProduct) => {
        return (Number(firstProduct.price) - Number(secondProduct.price)) * multiplier;
    });
}

/**
 * Busca productos por coincidencia parcial en el nombre.
 *
 * @param {string} query - Texto ingresado por la persona usuaria.
 * @returns {Array<Object>} Productos cuyo nombre coincide con la búsqueda.
 */
function searchByName(query = "") {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
        return [];
    }

    return getAll().filter((product) => {
        return typeof product.name === "string" &&
            product.name.toLowerCase().includes(normalizedQuery);
    });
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
function getHomeData(search = "", sort = "") {
    const products = sort === "asc" || sort === "desc"
        ? getSortedByPrice(sort)
        : getAll();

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

        /// Seleccionamos hasta diez productos al azar, sin repetirlos.
        topProducts: getRandomProducts(10),
        sort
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
    getSortedByPrice,
    searchByName,
    getById,
    getByCategory,
    getHomeData,
    getRelatedProducts,
    getRandomProducts,
    getProductPageData
};