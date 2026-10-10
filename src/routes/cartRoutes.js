const express = require("express");

// Creamos el enrutador para las operaciones del carrito.
const router = express.Router();

// Importamos el controlador del carrito.
const cartController = require("../controllers/cartController");

// Muestra el carrito.
router.get("/", cartController.showCart);

// Devuelve el contador actual y renueva la sesión si hace falta.
router.get("/count", cartController.getCartCount);

// Procesan los formularios del carrito.
router.post("/add", cartController.addToCart);
router.post("/update", cartController.updateCart);
router.post("/remove", cartController.removeFromCart);
router.post("/coupon", cartController.applyCoupon);
router.post("/clear", cartController.clearCart);

module.exports = router;