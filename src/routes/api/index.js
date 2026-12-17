const express = require("express");
const router = express.Router();
const productsApiController = require("../../controllers/api/productsApiController");
const categoriesApiController = require("../../controllers/api/categoriesApiController");
const statsApiController = require("../../controllers/api/statsApiController");
const authApiController = require("../../controllers/api/authApiController");
const verifyToken = require("../../middleware/verifyToken");
const requireAdmin = require("../../middleware/requireAdmin");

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

// Devuelve todos los productos del catálogo en JSON (público).
router.get("/products", productsApiController.getAll);

// Devuelve un producto específico mediante su ID (público).
router.get("/products/:id", productsApiController.getById);

// Permite crear productos mediante una petición JSON (solo admin autenticado).
router.post("/products", verifyToken, requireAdmin, productsApiController.create);

// Permite actualizar un producto existente mediante su ID (solo admin autenticado).
router.put("/products/:id", verifyToken, requireAdmin, productsApiController.update);

// Permite eliminar un producto existente mediante su ID (solo admin autenticado).
router.delete("/products/:id", verifyToken, requireAdmin, productsApiController.remove);

// Devuelve todas las categorías en JSON.
router.get("/categories", categoriesApiController.getAll);

// Devuelve los detalles de una categoría mediante su ID.
router.get("/categories/:id", categoriesApiController.getById);

// Registra una nueva categoría mediante una petición JSON (solo admin autenticado).
router.post("/categories", verifyToken, requireAdmin, categoriesApiController.create);

// Modifica una categoría existente mediante su ID (solo admin autenticado).
router.put("/categories/:id", verifyToken, requireAdmin, categoriesApiController.update);

// Elimina una categoría existente mediante su ID (solo admin autenticado).
router.delete("/categories/:id", verifyToken, requireAdmin, categoriesApiController.remove);

// Devuelve el total de productos y categorías para el Dashboard.
router.get("/stats", statsApiController.getStats);

// Permite al cliente obtener un JWT para acceder a las rutas protegidas de la API.
router.post("/auth/login", authApiController.login);

// Ruta protegida: devuelve la identidad contenida en el token (requiere verifyToken).
router.get("/auth/me", verifyToken, authApiController.me);

module.exports = router;
