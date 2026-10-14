const express = require("express");
const router = express.Router();
const productsApiController = require("../../controllers/api/productsApiController");
const statsApiController = require("../../controllers/api/statsApiController");

/**
 * Comprueba que el sistema de rutas de la API está funcionando.
 * @param {object} req - Petición HTTP.
 * @param {object} res - Respuesta HTTP.
 */
function apiStatus(req, res) {
    return res.status(200).json({
        message: "API de MiEcommerce funcionando"
    });
}

// Ruta inicial para comprobar el funcionamiento de la API.
router.get("/", apiStatus);

// Devuelve todos los productos del catálogo en JSON.
router.get("/products", productsApiController.getAll);

// Devuelve un producto específico mediante su ID.
router.get("/products/:id", productsApiController.getById);

// Permite crear productos mediante una petición JSON.
router.post("/products", productsApiController.create);

// Permite actualizar un producto existente mediante su ID.
router.put("/products/:id", productsApiController.update);

// Permite eliminar un producto existente mediante su ID.
router.delete("/products/:id", productsApiController.remove);

// Devuelve el total de productos y categorías para el Dashboard.
router.get("/stats", statsApiController.getStats);

module.exports = router;