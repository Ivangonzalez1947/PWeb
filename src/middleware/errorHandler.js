/**
 * Distingue errores de petición de errores internos.
 * Los detalles internos se muestran únicamente en la terminal.
 */
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const currentUser = res.locals.currentUser ?? null;
  const cartCount = res.locals.cartCount ?? 0;

  // Respondemos con mensajes controlados para errores esperados.
  if (err.status === 400 || err.status === 404) {
    const statusCode = err.status;
    const errorMessage = statusCode === 400
      ? "El identificador del producto debe ser un número entero positivo."
      : "No encontramos ese producto.";

    return res.status(statusCode).render("layouts/main", {
      pageTitle: `MiEcommerce | Error ${statusCode}`,
      pageStyles: ["/css/404.css"],
      bodyClass: "page-not-found",
      shellClass: "",
      contentView: "../pages/request-error",
      currentUser,
      cartCount,
      statusCode,
      errorMessage
    });
  }

  // Los demás errores siguen utilizando la página 500.
  console.error("Error al procesar la petición:", err);

  return res.status(500).render("layouts/main", {
    pageTitle: "MiEcommerce | Error interno",
    pageStyles: ["/css/404.css"],
    bodyClass: "page-not-found",
    shellClass: "",
    contentView: "../pages/500",
    currentUser,
    cartCount
  });
}

module.exports = errorHandler;