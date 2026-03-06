const pool = require("../config/db");

function buildTicketFilters(filters, user) {
  const clauses = [];
  const params = [];

  if (user.rol === "Empleado") {
    clauses.push("t.usuario_id = ?");
    params.push(user.id);
  }

  if (filters.estadoId) {
    clauses.push("t.estado_id = ?");
    params.push(filters.estadoId);
  }
  if (filters.prioridadId) {
    clauses.push("t.prioridad_id = ?");
    params.push(filters.prioridadId);
  }
  if (filters.categoriaId) {
    clauses.push("t.categoria_id = ?");
    params.push(filters.categoriaId);
  }
  if (filters.search) {
    clauses.push("(t.codigo LIKE ? OR t.titulo LIKE ?)");
    params.push(`%${filters.search}%`, `%${filters.search}%`);
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  return { where, params };
}

async function findAll(filters, user) {
  const { where, params } = buildTicketFilters(filters, user);
  const [rows] = await pool.execute(
    `SELECT
      t.id, t.codigo, t.titulo, t.created_at,
      e.nombre AS estado, p.nombre AS prioridad, c.nombre AS categoria,
      u.nombre AS solicitante, a.nombre AS asignado_a
    FROM tickets t
    JOIN estados e ON e.id = t.estado_id
    JOIN prioridades p ON p.id = t.prioridad_id
    JOIN categorias c ON c.id = t.categoria_id
    JOIN usuarios u ON u.id = t.usuario_id
    LEFT JOIN usuarios a ON a.id = t.asignado_a
    ${where}
    ORDER BY t.created_at DESC`,
    params
  );
  return rows;
}

async function findById(id, user) {
  const accessClause = user.rol === "Empleado" ? "AND t.usuario_id = ?" : "";
  const params = user.rol === "Empleado" ? [id, user.id] : [id];
  const [rows] = await pool.execute(
    `SELECT
      t.*,
      e.nombre AS estado, p.nombre AS prioridad, c.nombre AS categoria,
      u.nombre AS solicitante, u.email AS solicitante_email,
      a.nombre AS asignado_nombre
    FROM tickets t
    JOIN estados e ON e.id = t.estado_id
    JOIN prioridades p ON p.id = t.prioridad_id
    JOIN categorias c ON c.id = t.categoria_id
    JOIN usuarios u ON u.id = t.usuario_id
    LEFT JOIN usuarios a ON a.id = t.asignado_a
    WHERE t.id = ? ${accessClause}`,
    params
  );
  return rows[0];
}

async function createTicket(data) {
  const [result] = await pool.execute(
    `INSERT INTO tickets
      (codigo, titulo, descripcion, usuario_id, categoria_id, prioridad_id, estado_id, equipo_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.codigo,
      data.titulo,
      data.descripcion,
      data.usuarioId,
      data.categoriaId,
      data.prioridadId,
      data.estadoId,
      data.equipoId || null
    ]
  );
  return result.insertId;
}

async function updateTicket(id, data) {
  await pool.execute(
    `UPDATE tickets
     SET titulo = ?, descripcion = ?, categoria_id = ?, prioridad_id = ?, equipo_id = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [
      data.titulo,
      data.descripcion,
      data.categoriaId,
      data.prioridadId,
      data.equipoId || null,
      id
    ]
  );
}

async function deleteTicket(id) {
  await pool.execute("DELETE FROM tickets WHERE id = ?", [id]);
}

async function updateStatus(id, estadoId, closingFields = {}) {
  const isClosed = closingFields.fechaCierre ? ", fecha_cierre = ?, solucion = ?" : "";
  const params = [estadoId];
  if (closingFields.fechaCierre) {
    params.push(closingFields.fechaCierre, closingFields.solucion || null);
  }
  params.push(id);

  await pool.execute(
    `UPDATE tickets SET estado_id = ?, updated_at = CURRENT_TIMESTAMP ${isClosed} WHERE id = ?`,
    params
  );
}

async function assignTicket(id, userId) {
  await pool.execute("UPDATE tickets SET asignado_a = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [
    userId,
    id
  ]);
}

async function addComment(ticketId, usuarioId, mensaje, esInterno = 0) {
  await pool.execute(
    "INSERT INTO comentarios (ticket_id, usuario_id, mensaje, es_interno) VALUES (?, ?, ?, ?)",
    [ticketId, usuarioId, mensaje, esInterno]
  );
}

async function getComments(ticketId, user) {
  const internalFilter = user.rol === "Empleado" ? "AND c.es_interno = 0" : "";
  const [rows] = await pool.execute(
    `SELECT c.id, c.mensaje, c.es_interno, c.created_at, u.nombre AS autor
     FROM comentarios c
     JOIN usuarios u ON u.id = c.usuario_id
     WHERE c.ticket_id = ? ${internalFilter}
     ORDER BY c.created_at ASC`,
    [ticketId]
  );
  return rows;
}

module.exports = {
  findAll,
  findById,
  createTicket,
  updateTicket,
  deleteTicket,
  updateStatus,
  assignTicket,
  addComment,
  getComments
};
