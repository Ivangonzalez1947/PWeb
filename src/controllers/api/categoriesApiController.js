const categoriesService = require("../../services/categoriesService");

/**
 * Traduce los errores conocidos a respuestas JSON.
 * Los errores inesperados se delegan al manejador general.
 *
 * @param {Error} error - Error lanzado por el servicio o por SQLite.
 * @param {object} res - Respuesta HTTP.
 * @param {Function} next - Continúa con el middleware de errores.
 * @returns {void}
 */
function handleError(error, res, next) {
    if ([400, 404, 409].includes(error.status)) {
        return res.status(error.status).json({
            error: error.message
        });
    }

    // Una categoría con productos asociados no puede eliminarse.
    if (error.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
        return res.status(409).json({
            error: "No se puede eliminar la categoría porque tiene productos asociados."
        });
    }

    // Protege contra nombres repetidos si dos peticiones coinciden.
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
        return res.status(409).json({
            error: "Ya existe una categoría con ese nombre."
        });
    }

    return next(error);
}


/**
 * Devuelve el listado de categorías en JSON.
 *
 * @param {object} req - Petición HTTP.
 * @param {object} res - Respuesta HTTP.
 * @param {Function} next - Continúa con el middleware de errores.
 */
function getAll(req, res, next) {
    try {
        return res.status(200).json(categoriesService.getAll());
    } catch (error) {
        return handleError(error, res, next);
    }
}


/**
 * Devuelve los detalles de una categoría.
 *
 * @param {object} req - Petición HTTP con el ID en la URL.
 * @param {object} res - Respuesta HTTP.
 * @param {Function} next - Continúa con el middleware de errores.
 */
function getById(req, res, next) {
    try {
        return res.status(200).json(categoriesService.getById(req.params.id));
    } catch (error) {
        return handleError(error, res, next);
    }
}


/**
 * Registra una categoría nueva y responde 201 Created.
 *
 * @param {object} req - Petición HTTP con el nombre en el cuerpo JSON.
 * @param {object} res - Respuesta HTTP.
 * @param {Function} next - Continúa con el middleware de errores.
 */
function create(req, res, next) {
    try {
        const category = categoriesService.create(req.body);

        return res.status(201).json(category);
    } catch (error) {
        return handleError(error, res, next);
    }
}


/**
 * Modifica una categoría existente.
 *
 * @param {object} req - Petición HTTP con el ID y el nuevo nombre.
 * @param {object} res - Respuesta HTTP.
 * @param {Function} next - Continúa con el middleware de errores.
 */
function update(req, res, next) {
    try {
        const category = categoriesService.update(req.params.id, req.body);

        return res.status(200).json(category);
    } catch (error) {
        return handleError(error, res, next);
    }
}


/**
 * Elimina una categoría y responde 200 con la categoría eliminada.
 *
 * @param {object} req - Petición HTTP con el ID en la URL.
 * @param {object} res - Respuesta HTTP.
 * @param {Function} next - Continúa con el middleware de errores.
 */
function remove(req, res, next) {
    try {
        const category = categoriesService.remove(req.params.id);

        return res.status(200).json(category);
    } catch (error) {
        return handleError(error, res, next);
    }
}


module.exports = {
    getAll,
    getById,
    create,
    update,
    remove
};
