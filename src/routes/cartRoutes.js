const express = require("express");

const router = express.Router(); // Creamos el enrutador para las operaciones del carrito.

const cartController = require("../controllers/cartController"); // Importamos el controlador del carrito.

const requireUserSession = require("../middleware/requireUserSession"); // Importo el middleware que exige sesión iniciada.

// La reconexión del WebSocket consulta el contador también en páginas públicas.
router.get("/count", cartController.getCartCount);

// Desde router.use(requireUserSession) hacia abajo, para abrir el carrito y modificarlo hay que iniciar sesión.
router.use(requireUserSession);

router.get("/", cartController.showCart);
router.post("/add", cartController.addToCart);
router.post("/update", cartController.updateCart);
router.post("/remove", cartController.removeFromCart);
router.post("/coupon", cartController.applyCoupon);
router.post("/clear", cartController.clearCart);

module.exports = router;