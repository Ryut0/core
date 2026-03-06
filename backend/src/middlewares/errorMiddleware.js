function errorMiddleware(err, req, res, next) {
  // eslint-disable-next-line no-console
  console.error(err);
  const status = err.status || 500;
  const isClientError = status >= 400 && status < 500;
  res.status(status).json({
    message: isClientError ? err.message : "Error interno del servidor"
  });
}

module.exports = errorMiddleware;
