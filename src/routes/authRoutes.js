const express = require("express");
const requireGuest = require("../middleware/requireGuest"); // Importo el middleware que verifica si el usuario es invitado.
const requireUserSession = require("../middleware/requireUserSession"); // Importo el middleware que verifica si el usuario tiene sesión iniciada.

const router = express.Router(); // Creo el enrutador para las rutas de autenticación.

const authController = require("../controllers/authController") // Importo el controlador de autenticación.

// Registro: muestro el formulario y proceso sus datos.
router.get("/register", requireGuest, authController.showRegister);
router.post("/register", requireGuest, authController.register);

// Login: muestro el formulario y proceso sus datos.
router.get("/login", requireGuest, authController.showLogin);
router.post("/login", requireGuest, authController.login);

// Cierre de sesión.
router.post("/logout", requireUserSession, authController.logout);

// Exporto el enrutador para conectarlo con express.
module.exports = router;
