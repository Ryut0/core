const express = require("express");
const rateLimit = require("express-rate-limit");
const authController = require("../controllers/authController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const {
  validateLogin,
  validateGoogleLogin,
  validateVerify2fa,
  validateResend2fa,
  validateRegister
} = require("../middlewares/validationMiddleware");

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Demasiados intentos de login. Intenta mas tarde." }
});

const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Demasiados intentos OTP. Intenta mas tarde." }
});

router.post("/login", loginLimiter, validateLogin, authController.login);
router.post("/google", loginLimiter, validateGoogleLogin, authController.googleLogin);
router.post("/verify-2fa", otpLimiter, validateVerify2fa, authController.verify2fa);
router.post("/resend-2fa", otpLimiter, validateResend2fa, authController.resend2fa);
router.post(
  "/register",
  loginLimiter,
  authMiddleware,
  roleMiddleware("Administrador"),
  validateRegister,
  authController.register
);
router.post("/logout", authMiddleware, authController.logout);

module.exports = router;
