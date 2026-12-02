const express = require("express");

// Creamos el enrutador para finalizar la compra.
const router = express.Router();

// Importamos el controlador del checkout.
const checkoutController = require("../controllers/checkoutController");

const requireUserSession = require("../middleware/requireUserSession");

// Muestra el formulario y el resumen del pedido.
router.get("/checkout", requireUserSession, checkoutController.showCheckout);

// Procesa la compra simulada.
router.post("/checkout", requireUserSession, checkoutController.processCheckout);

// Muestra la confirmación.
router.get("/order-success", requireUserSession, checkoutController.showOrderSuccess);

module.exports = router;