const express = require("express");

// Creamos el enrutador para finalizar la compra.
const router = express.Router();

// Importamos el controlador del checkout.
const checkoutController = require("../controllers/checkoutController");

// Muestra el formulario y el resumen del pedido.
router.get("/checkout", checkoutController.showCheckout);

// Procesa la compra simulada.
router.post("/checkout", checkoutController.processCheckout);

// Muestra la confirmación.
router.get("/order-success", checkoutController.showOrderSuccess);

module.exports = router;