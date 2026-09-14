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
  const content = fs.readFileSync(PRODUCTS_FILE_PATH, "utf8");
  const products = JSON.parse(content);
  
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
 * Filtra únicamente productos de la MISMA categoría (Punto 3 de corrección).
 * Excluye el producto actual y elige hasta 4 al azar si hay más.
 * @param {*} selectedProduct 
 * @param {*} limit 
 * @returns products
 */
function getRelatedProducts(selectedProduct, limit = 4) {
  if (!selectedProduct || !selectedProduct.category) return [];

  const products = readProducts();

  // Filtrado estricto: misma categoría y diferente ID
  const sameCategoryProducts = products.filter(
    (product) =>
      product.id !== selectedProduct.id &&
      product.category &&
      product.category.toLowerCase() === selectedProduct.category.toLowerCase()
  );

  // Si hay más de 4, seleccionamos 4 al azar
  return sameCategoryProducts
    .sort(() => Math.random() - 0.5)
    .slice(0, limit);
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