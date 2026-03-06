const authService = require("../services/authService");

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function verify2fa(req, res, next) {
  try {
    const { requestId, code } = req.body;
    const result = await authService.verify2fa({ requestId, code });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function resend2fa(req, res, next) {
  try {
    const { requestId } = req.body;
    const result = await authService.resend2fa({ requestId });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function googleLogin(req, res, next) {
  try {
    const { credential } = req.body;
    const result = await authService.googleLogin({ credential });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function register(req, res, next) {
  try {
    const { nombre, email, password, rolId } = req.body;
    const user = await authService.register({ nombre, email, password, rolId });
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
}

function logout(req, res) {
  res.json({ message: "Sesion cerrada" });
}

module.exports = {
  login,
  verify2fa,
  resend2fa,
  googleLogin,
  register,
  logout
};
