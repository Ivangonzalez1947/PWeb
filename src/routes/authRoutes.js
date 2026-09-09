const express = require("express");

const router = express.Router(); // Creo el enrutador para las rutas de autenticación.

const authController = require("../controllers/authController") // Importo el controlador de autenticación.

// Registro: muestro el formulario y proceso sus datos.
router.get("/register", authController.showRegister); // Muestra
router.post("/register", authController.register); // Procesa

// Login: muestro el formulario y proceso sus datos.
router.get("/login", authController.showLogin); // Muestra
router.post("/login", authController.login); // Procesa

// Cierre de sesión.
router.post("/logout", authController.logout)

// Exporto el enrutador para conectarlo con express.
module.exports = router;
