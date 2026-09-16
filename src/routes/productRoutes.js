const express = require("express");

// Enrutador para gestionar categorías y detalle de productos
const router = express.Router();

// Importo el controlador de productos
const productController = require("../controllers/productController.js");

// Atiende la vista por categorías: /categories/Bebidas, /categories/Juegos, etc.
router.get("/categories/:categoryName", productController.getByCategory);

// Muestra el catálogo completo con ordenamiento opcional.
router.get("/products", productController.showProducts);

// Atiende el detalle de producto con la URL requerida por el profesor: /products/coca-cola
router.get("/products/:id", productController.showProductPage);

module.exports = router;