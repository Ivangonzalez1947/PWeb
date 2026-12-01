// Middleware de autorización para US4: permite el paso solo si el usuario tiene rol admin.
function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: "No autenticado" });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Acceso denegado: se requiere rol admin" });
  }

  return next();
}

module.exports = requireAdmin;
