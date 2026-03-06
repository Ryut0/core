function roleMiddleware(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.user || !rolesPermitidos.includes(req.user.rol)) {
      return res.status(403).json({ message: "No autorizado para esta acción" });
    }
    next();
  };
}

module.exports = roleMiddleware;
