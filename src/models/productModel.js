// Módulos de Node para leer archivos y construir rutas.
const fs = require("node:fs");
const path = require("node:path");

/**
 * Ruta al catálogo que se calcula desde src/models
 */
const PRODUCTS_FILE_PATH = path.join(__dirname, "..", "data", "products.json");

/**
 * Lee el catálogo guardado en el archivo.
 * @returns products
 */
function readProducts() {
  // Leo el contenido como texto
  const content = fs.readFileSync(PRODUCTS_FILE_PATH, "utf8"); // con uft8 indico que quiero obtener texto.
  // Convierto el texto JSON en datos de JS.
  const products = JSON.parse(content);
  // El catálogo tiene que ser un arreglo de productos.
  if (!Array.isArray(products)) {
    throw new Error("El catálogo de productos debe ser un arreglo.");
  }

  return products;
}

/**
 * Con esta función devuelvo todos los productos.
 * @returns products
 */
function getAll() {
  return readProducts();
}

/**
 * Busca un producto por su ID, si no encuentra devuelve undefined.
 * @param {*} id 
 * @returns product
 */
function getById(id) {
    const products = readProducts();
    return products.find((product) => product.id === id);
}

/**
 * Ordena primero los productos de la misma categoría y luego los que
 * comparten palabras clave. De esta manera las sugerencias son relevantes.
 * @param {*} selectedProduct 
 * @param {*} limit 
 * @returns products
 */
function getRelatedProducts(selectedProduct, limit = 4) {
  const products = readProducts();

  return products
    .filter((product) => product.id !== selectedProduct.id)
    .map((product) => {
      const sharedKeywords = (product.keywords || []).filter((keyword) =>
        (selectedProduct.keywords || []).includes(keyword)
      ).length;

      const sameCategory = product.category === selectedProduct.category ? 10 : 0;

      return {
        product,
        score: sameCategory + sharedKeywords
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.product);
}

/**
 * Se utiliza en la pantalla de error para ofrecer productos diferentes.
 * @param {*} limit 
 * @returns products
 */
function getRandomProducts(limit = 4) {
  const products = readProducts();
  return [...products]
    .sort(() => Math.random() - 0.5)
    .slice(0, limit);
}

// Exporto las funciones que van a poder utilizar otros archivos.
module.exports = {
  getAll, 
  getRelatedProducts,
  getRandomProducts,
  getById
};