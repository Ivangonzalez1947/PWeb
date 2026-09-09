const express = require("express");

// Creo el enrutador para las rutas de la cuenta.
const router = express.Router();

// Importo el controlador de la cuenta.
const accountController = require("../controllers/accountController");

// Atiendo las peticiones GET a /account
router.get("/", accountController.showAccount);

module.exports = router;