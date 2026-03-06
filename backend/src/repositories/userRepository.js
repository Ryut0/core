const pool = require("../config/db");

async function findByEmail(email) {
  const [rows] = await pool.execute(
    `SELECT u.id, u.nombre, u.email, u.password_hash, u.activo, r.nombre AS rol, u.rol_id
     FROM usuarios u
     JOIN roles r ON r.id = u.rol_id
     WHERE u.email = ?`,
    [email]
  );
  return rows[0];
}

async function findById(id) {
  const [rows] = await pool.execute(
    `SELECT u.id, u.nombre, u.email, r.nombre AS rol
     FROM usuarios u
     JOIN roles r ON r.id = u.rol_id
     WHERE u.id = ?`,
    [id]
  );
  return rows[0];
}

async function createUser({ nombre, email, passwordHash, rolId }) {
  const [result] = await pool.execute(
    "INSERT INTO usuarios (rol_id, nombre, email, password_hash) VALUES (?, ?, ?, ?)",
    [rolId, nombre, email, passwordHash]
  );
  return result.insertId;
}

async function updateProfile({ id, nombre, email }) {
  await pool.execute("UPDATE usuarios SET nombre = ?, email = ? WHERE id = ?", [
    nombre,
    email,
    id
  ]);
}

module.exports = {
  findByEmail,
  findById,
  createUser,
  updateProfile
};
