
const productsService = require("../../services/productsService");

/**
 * Obtiene todos los productos del catálogo.
 * Responde con los datos en formato JSON.
 *
 * @param {object} req - Petición HTTP.
 * @param {object} res - Respuesta HTTP.
 */
function getAll(req, res) {
    const products = productsService.getAll();

    return res.status(200).json(products);
}


/**
 * Obtiene un producto por su identificador.
 * Responde con JSON y maneja los errores 400 y 404.
 *
 * @param {object} req - Petición HTTP.
 * @param {object} res - Respuesta HTTP.
 */
function getById(req, res) {
    try {
        const product = productsService.getById(req.params.id);

        return res.status(200).json(product);
    } catch (error) {
        if (error.status === 404) {
            return res.status(404).json({
                error: "Producto no encontrado"
            });
        }

        if (error.status === 400) {
            return res.status(400).json({
                error: "ID de producto inválido"
            });
        }

        // Los errores inesperados deben llegar al manejador general.
        throw error;
    }
}


/**
 * Recibe los datos de un producto y solicita su creación.
 *
 * @param {object} req - Petición HTTP.
 * @param {object} res - Respuesta HTTP.
 */
function create(req, res) {
    try {
        const product = productsService.create(req.body);

        return res.status(201).json(product);
    } catch (error) {
        if (error.status === 400) {
            return res.status(400).json({
                error: error.message
            });
        }

        // Una categoría inexistente provoca un error de clave foránea.
        if (error.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
            return res.status(400).json({
                error: "La categoría indicada no existe"
            });
        }

        // Los errores inesperados se delegan al manejador general.
        throw error;
    }
}


/**
 * Actualiza los datos de un producto existente.
 *
 * @param {object} req - Petición HTTP.
 * @param {object} res - Respuesta HTTP.
 * @param {Function} next - Continúa con el middleware de errores.
 */
function update(req, res, next) {
    try {
        const product = productsService.update(req.params.id, req.body);

        return res.status(200).json(product);
    } catch (error) {
        if (error.status === 400 || error.status === 404) {
            return res.status(error.status).json({
                error: error.message
            });
        }

        if (error.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
            return res.status(400).json({
                error: "La categoría indicada no existe"
            });
        }

        // Los errores inesperados se delegan al middleware general.
        return next(error);
    }
}


/**
 * Elimina un producto existente mediante su ID.
 *
 * @param {object} req - Petición HTTP.
 * @param {object} res - Respuesta HTTP.
 * @param {Function} next - Continúa con el middleware de errores.
 */
function remove(req, res, next) {
    try {
        productsService.remove(req.params.id);

        // 204 indica que se eliminó correctamente, sin contenido.
        return res.status(204).send();
    } catch (error) {

        if (error.status === 400 || error.status === 404) {
            return res.status(error.status).json({
                error: error.message
            });
        }

        // Impide eliminar productos asociados a pedidos existentes.
        if (error.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
            return res.status(400).json({
                error: "No se puede eliminar el producto porque tiene registros asociados."
            });
        }

        // Delega los errores inesperados al middleware general.
        return next(error);

    }
}


module.exports = {
    getAll,
    getById,
    create,
    update,
    remove
};
