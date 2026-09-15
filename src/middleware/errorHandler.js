/**
 * Maneja errores internos durante el procesamiento de una petición.
 * Registra el error en la terminal y muestra una página genérica.
 *
 * @param {Error} err - Error recibido por Express.
 * @param {import("express").Request} req - Petición actual.
 * @param {import("express").Response} res - Respuesta al navegador.
 * @param {import("express").NextFunction} next - Siguiente manejador.
 * @returns {void}
 */
function errorHandler(err, req, res, next) {
    // Mostramos el detalle técnico solamente en la terminal.
    console.error("Error al procesar la petición:", err);

    // Si la respuesta ya comenzó, delegamos el error.
    if (res.headersSent) {
        return next(err);
    }

    // El error pudo ocurrir antes de preparar los datos del header.
    const currentUser = res.locals.currentUser ?? null;
    const cartCount = res.locals.cartCount ?? 0;

    return res.status(500).render("layouts/main", {
        pageTitle: "MiEcommerce | Error interno",
        pageStyles: ["/css/404.css"],
        bodyClass: "page-not-found",
        shellClass: "",
        contentView: "../pages/500",

        // Conservamos los valores de respaldo para el header.
        currentUser,
        cartCount
    });

}

module.exports = errorHandler;