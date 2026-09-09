const express = require("express");

// Creo un enrutador para grupar las rutas del inicio.
const router = express.Router(); // express.Router() crea un objeto en el que podemos definir rutas,

// Importo el controlador que atiende estas peticiones.
const homeController = require("../controllers/homeController");

// Cuando llega una petición GET a la raíz, Express ejecuta index.
router.get("/", homeController.index);

// Exporto el enrutador para conectarlo desde app.js.
module.exports = router;