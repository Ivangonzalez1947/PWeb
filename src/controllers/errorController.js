// Va a responder cuando ninguna ruta de la aplicación coincida.
function notFound(req, res) {
    return res.status(404).render("pages/404"); // El estado 404 va a renderizar la vista de 404.
}

module.exports = {
    notFound
}