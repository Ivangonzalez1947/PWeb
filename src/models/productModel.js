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
  const normalizedId = String(id ?? "").trim().toLowerCase();

  return products.find((product) => {
    const productId = String(product.id ?? "").trim().toLowerCase();
    return productId === normalizedId;
  });
}


// Exporto las funciones que van a poder utilizar otros archivos.
module.exports = {
    getAll,
    getById
};