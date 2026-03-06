function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isEmail(value) {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isPositiveInt(value) {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}

function validateIdParam(req, res, next) {
  if (!isPositiveInt(req.params.id)) {
    return next(badRequest("Parametro id invalido"));
  }
  return next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body;
  if (!isEmail(email)) return next(badRequest("Email invalido"));
  if (!isNonEmptyString(password) || password.length < 6) {
    return next(badRequest("Password invalida"));
  }
  return next();
}

function validateGoogleLogin(req, res, next) {
  const { credential } = req.body;
  if (!isNonEmptyString(credential)) {
    return next(badRequest("Credential de Google requerida"));
  }
  return next();
}

function validateVerify2fa(req, res, next) {
  const { requestId, code } = req.body;
  if (!isNonEmptyString(requestId) || !/^[a-f0-9-]{36}$/i.test(requestId)) {
    return next(badRequest("requestId invalido"));
  }
  if (!isNonEmptyString(code) || !/^\d{6}$/.test(code)) {
    return next(badRequest("Codigo OTP invalido"));
  }
  return next();
}

function validateResend2fa(req, res, next) {
  const { requestId } = req.body;
  if (!isNonEmptyString(requestId) || !/^[a-f0-9-]{36}$/i.test(requestId)) {
    return next(badRequest("requestId invalido"));
  }
  return next();
}

function validateRegister(req, res, next) {
  const { nombre, email, password, rolId } = req.body;
  if (!isNonEmptyString(nombre)) return next(badRequest("Nombre requerido"));
  if (!isEmail(email)) return next(badRequest("Email invalido"));
  if (!isNonEmptyString(password) || password.length < 8) {
    return next(badRequest("Password debe tener al menos 8 caracteres"));
  }
  if (!isPositiveInt(rolId)) return next(badRequest("rolId invalido"));
  return next();
}

function validateProfileUpdate(req, res, next) {
  const { nombre, email } = req.body;
  if (nombre !== undefined && !isNonEmptyString(nombre)) {
    return next(badRequest("Nombre invalido"));
  }
  if (email !== undefined && !isEmail(email)) {
    return next(badRequest("Email invalido"));
  }
  if (nombre === undefined && email === undefined) {
    return next(badRequest("Debes enviar al menos un campo para actualizar"));
  }
  return next();
}

function validateCreateTicket(req, res, next) {
  const { titulo, descripcion, categoriaId, prioridadId, equipoId } = req.body;
  if (!isNonEmptyString(titulo)) return next(badRequest("Titulo requerido"));
  if (!isNonEmptyString(descripcion)) return next(badRequest("Descripcion requerida"));
  if (!isPositiveInt(categoriaId)) return next(badRequest("categoriaId invalido"));
  if (!isPositiveInt(prioridadId)) return next(badRequest("prioridadId invalido"));
  if (equipoId !== null && equipoId !== undefined && !isPositiveInt(equipoId)) {
    return next(badRequest("equipoId invalido"));
  }
  return next();
}

function validateUpdateTicket(req, res, next) {
  return validateCreateTicket(req, res, next);
}

function validateUpdateTicketStatus(req, res, next) {
  const { estadoId, solucion } = req.body;
  if (!isPositiveInt(estadoId)) return next(badRequest("estadoId invalido"));
  if (solucion !== undefined && !isNonEmptyString(solucion)) {
    return next(badRequest("solucion invalida"));
  }
  return next();
}

function validateAssignTicket(req, res, next) {
  const { userId } = req.body;
  if (!isPositiveInt(userId)) return next(badRequest("userId invalido"));
  return next();
}

function validateAddComment(req, res, next) {
  const { mensaje, esInterno } = req.body;
  if (!isNonEmptyString(mensaje)) return next(badRequest("Mensaje requerido"));
  if (esInterno !== undefined && ![0, 1, true, false].includes(esInterno)) {
    return next(badRequest("esInterno invalido"));
  }
  return next();
}

module.exports = {
  validateIdParam,
  validateLogin,
  validateGoogleLogin,
  validateVerify2fa,
  validateResend2fa,
  validateRegister,
  validateProfileUpdate,
  validateCreateTicket,
  validateUpdateTicket,
  validateUpdateTicketStatus,
  validateAssignTicket,
  validateAddComment
};
