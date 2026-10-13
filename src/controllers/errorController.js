
/**
 * Maneja las rutas que no existen.
 * Devuelve JSON para la API y una página EJS para el sitio web.
 *
 * @param {import("express").Request} req - Petición recibida.
 * @param {import("express").Response} res - Respuesta al cliente.
 * @returns {void}
 */
function notFound(req, res) {
    // Las rutas inexistentes de la API responden con JSON.
    if (req.path === "/api" || req.path.startsWith("/api/")) {
        return res.status(404).json({
            error: "Endpoint no encontrado"
        });
    }

    // Conservamos la página 404 del sitio tradicional.
    return res.status(404).render("layouts/main", {
        pageTitle: "MiEcommerce | Página no encontrada",
        pageStyles: ["/css/404.css"],
        bodyClass: "page-not-found",
        shellClass: "",
        contentView: "../pages/404"
    });
}


module.exports = {
    notFound
}