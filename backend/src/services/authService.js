const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { OAuth2Client } = require("google-auth-library");
const userRepository = require("../repositories/userRepository");
const authOtpRepository = require("../repositories/authOtpRepository");
const { sendOtpEmail } = require("../config/mailer");
const { createToken } = require("../utils/jwt");

const MAX_OTP_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_RESEND_COUNT = 3;
const GOOGLE_EMPLOYEE_ROLE_ID = 3;

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || "");

function createOtpCodeAndHash() {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const hash = crypto.createHash("sha256").update(code).digest("hex");
  return { code, hash };
}

function createOtpExpiryDate() {
  return new Date(Date.now() + Number(process.env.OTP_EXPIRES_MINUTES || 10) * 60 * 1000);
}

async function login(email, password) {
  const user = await userRepository.findByEmail(email);
  if (!user || !user.activo) {
    const error = new Error("Credenciales invalidas");
    error.status = 401;
    throw error;
  }

  let validPassword = false;
  try {
    validPassword = await bcrypt.compare(password, user.password_hash);
  } catch (error) {
    validPassword = false;
  }

  if (!validPassword) {
    const error = new Error("Credenciales invalidas");
    error.status = 401;
    throw error;
  }

  const activeLock = await authOtpRepository.findActiveLockByUserId(user.id);
  if (activeLock) {
    const error = new Error("Cuenta temporalmente bloqueada por intentos fallidos de OTP. Espera 15 minutos.");
    error.status = 429;
    throw error;
  }

  const { code, hash } = createOtpCodeAndHash();
  const requestId = crypto.randomUUID();
  const now = new Date();

  await authOtpRepository.createOtpRequest({
    requestId,
    userId: user.id,
    otpHash: hash,
    expiresAt: createOtpExpiryDate(),
    lastSentAt: now
  });

  await sendOtpEmail(user.email, code, {
    userName: user.nombre,
    expiresMinutes: Number(process.env.OTP_EXPIRES_MINUTES || 10)
  });

  return {
    requires2fa: true,
    requestId,
    message: "Se envio un codigo de verificacion a tu correo."
  };
}

async function verify2fa({ requestId, code }) {
  const request = await authOtpRepository.findByRequestId(requestId);
  if (!request) {
    const error = new Error("Solicitud OTP no valida");
    error.status = 401;
    throw error;
  }

  if (request.consumed_at) {
    const error = new Error("Este codigo ya fue usado");
    error.status = 401;
    throw error;
  }

  if (request.lock_until && new Date(request.lock_until).getTime() > Date.now()) {
    const error = new Error("OTP bloqueado temporalmente. Intenta de nuevo en 15 minutos.");
    error.status = 429;
    throw error;
  }

  if (new Date(request.expires_at).getTime() < Date.now()) {
    const error = new Error("El codigo expiro. Solicita uno nuevo.");
    error.status = 401;
    throw error;
  }

  const incomingHash = crypto.createHash("sha256").update(String(code || "")).digest("hex");
  if (incomingHash !== request.otp_hash) {
    await authOtpRepository.incrementAttempts(requestId);

    const attempts = Number(request.attempts || 0) + 1;
    if (attempts >= MAX_OTP_ATTEMPTS) {
      const lockUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
      await authOtpRepository.lockRequest(requestId, lockUntil);
      const error = new Error("Demasiados intentos fallidos. OTP bloqueado por 15 minutos.");
      error.status = 429;
      throw error;
    }

    const remaining = MAX_OTP_ATTEMPTS - attempts;
    const error = new Error(`Codigo incorrecto. Te quedan ${remaining} intento(s).`);
    error.status = 401;
    throw error;
  }

  await authOtpRepository.consumeRequest(requestId);

  const token = createToken({ userId: request.user_id, rol: request.rol });
  return {
    token,
    user: {
      id: request.user_id,
      nombre: request.nombre,
      email: request.email,
      rol: request.rol
    }
  };
}

async function resend2fa({ requestId }) {
  const request = await authOtpRepository.findByRequestId(requestId);
  if (!request) {
    const error = new Error("Solicitud OTP no valida");
    error.status = 401;
    throw error;
  }

  if (request.consumed_at) {
    const error = new Error("Esta solicitud ya fue completada. Inicia sesion de nuevo.");
    error.status = 401;
    throw error;
  }

  if (request.lock_until && new Date(request.lock_until).getTime() > Date.now()) {
    const error = new Error("OTP bloqueado temporalmente. Intenta de nuevo en 15 minutos.");
    error.status = 429;
    throw error;
  }

  if (Number(request.resend_count || 0) >= MAX_RESEND_COUNT) {
    const error = new Error("Limite de reenvios alcanzado. Inicia sesion nuevamente.");
    error.status = 429;
    throw error;
  }

  if (request.last_sent_at) {
    const secondsFromLastSend = Math.floor(
      (Date.now() - new Date(request.last_sent_at).getTime()) / 1000
    );
    if (secondsFromLastSend < RESEND_COOLDOWN_SECONDS) {
      const waitSeconds = RESEND_COOLDOWN_SECONDS - secondsFromLastSend;
      const error = new Error(`Espera ${waitSeconds}s para reenviar otro codigo.`);
      error.status = 429;
      throw error;
    }
  }

  const { code, hash } = createOtpCodeAndHash();
  const now = new Date();
  const expiresAt = createOtpExpiryDate();

  await authOtpRepository.updateOtpAndResendMeta(requestId, hash, expiresAt, now);

  await sendOtpEmail(request.email, code, {
    userName: request.nombre,
    expiresMinutes: Number(process.env.OTP_EXPIRES_MINUTES || 10)
  });

  return {
    message: "Nuevo codigo enviado correctamente.",
    cooldownSeconds: RESEND_COOLDOWN_SECONDS
  };
}

async function register({ nombre, email, password, rolId }) {
  const exists = await userRepository.findByEmail(email);
  if (exists) {
    const error = new Error("El email ya esta registrado");
    error.status = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const userId = await userRepository.createUser({
    nombre,
    email,
    passwordHash,
    rolId
  });

  const created = await userRepository.findById(userId);
  return created;
}

async function googleLogin({ credential }) {
  if (!process.env.GOOGLE_CLIENT_ID) {
    const error = new Error("Google login no configurado en servidor.");
    error.status = 500;
    throw error;
  }

  if (!credential) {
    const error = new Error("Credential de Google requerida.");
    error.status = 400;
    throw error;
  }

  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID
  });
  const payload = ticket.getPayload();

  if (!payload || !payload.email || !payload.email_verified) {
    const error = new Error("No se pudo verificar tu cuenta de Google.");
    error.status = 401;
    throw error;
  }

  let user = await userRepository.findByEmail(payload.email);

  if (!user) {
    const randomPassword = crypto.randomBytes(24).toString("hex");
    const passwordHash = await bcrypt.hash(randomPassword, 10);
    const userId = await userRepository.createUser({
      nombre: payload.name || payload.email,
      email: payload.email,
      passwordHash,
      rolId: GOOGLE_EMPLOYEE_ROLE_ID
    });
    user = await userRepository.findById(userId);
  } else {
    user = await userRepository.findById(user.id);
  }

  const token = createToken({ userId: user.id, rol: user.rol });
  return {
    token,
    user
  };
}

module.exports = {
  login,
  verify2fa,
  resend2fa,
  googleLogin,
  register
};
