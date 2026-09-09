const express = require("express");

// Creo un enrutador para agrupar las rutas de productos.
const router = express.Router();

// Importo el controlador que muestra el detalle del producto.
const productController = require("../controllers/productController.js");

// Atiende /product y product?id=coca-cola
router.get("/", productController.showProductPage);

// Atiende /product/jack-daniels, por ejemplo.
router.get("/:id", productController.showProductPage); // id es un parámetro variable de la ruta

// Exporto el enrutador para conectarlo desde app.js.
module.exports = router;