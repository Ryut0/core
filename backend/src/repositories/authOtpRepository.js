const pool = require("../config/db");

async function createOtpRequest({
  requestId,
  userId,
  otpHash,
  expiresAt,
  lastSentAt
}) {
  await pool.execute(
    `INSERT INTO login_otp_requests
      (request_id, user_id, otp_hash, expires_at, last_sent_at)
     VALUES (?, ?, ?, ?, ?)`,
    [requestId, userId, otpHash, expiresAt, lastSentAt]
  );
}

async function findByRequestId(requestId) {
  const [rows] = await pool.execute(
    `SELECT r.*, u.nombre, u.email, u.rol_id, ro.nombre AS rol
     FROM login_otp_requests r
     JOIN usuarios u ON u.id = r.user_id
     JOIN roles ro ON ro.id = u.rol_id
     WHERE r.request_id = ?`,
    [requestId]
  );
  return rows[0];
}

async function findActiveLockByUserId(userId) {
  const [rows] = await pool.execute(
    `SELECT request_id, lock_until
     FROM login_otp_requests
     WHERE user_id = ?
       AND consumed_at IS NULL
       AND lock_until IS NOT NULL
       AND lock_until > NOW()
     ORDER BY id DESC
     LIMIT 1`,
    [userId]
  );
  return rows[0];
}

async function incrementAttempts(requestId) {
  await pool.execute(
    `UPDATE login_otp_requests
     SET attempts = attempts + 1
     WHERE request_id = ?`,
    [requestId]
  );
}

async function lockRequest(requestId, lockUntil) {
  await pool.execute(
    `UPDATE login_otp_requests
     SET lock_until = ?
     WHERE request_id = ?`,
    [lockUntil, requestId]
  );
}

async function updateOtpAndResendMeta(requestId, otpHash, expiresAt, lastSentAt) {
  await pool.execute(
    `UPDATE login_otp_requests
     SET otp_hash = ?,
         expires_at = ?,
         last_sent_at = ?,
         resend_count = resend_count + 1
     WHERE request_id = ?`,
    [otpHash, expiresAt, lastSentAt, requestId]
  );
}

async function consumeRequest(requestId) {
  await pool.execute(
    `UPDATE login_otp_requests
     SET consumed_at = CURRENT_TIMESTAMP
     WHERE request_id = ?`,
    [requestId]
  );
}

module.exports = {
  createOtpRequest,
  findByRequestId,
  findActiveLockByUserId,
  incrementAttempts,
  lockRequest,
  updateOtpAndResendMeta,
  consumeRequest
};
