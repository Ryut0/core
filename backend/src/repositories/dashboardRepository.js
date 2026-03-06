const pool = require("../config/db");

async function getStats() {
  const [totals] = await pool.execute(
    `SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN e.nombre = 'Abierto' THEN 1 ELSE 0 END) AS abiertos,
      SUM(CASE WHEN e.nombre = 'En proceso' THEN 1 ELSE 0 END) AS en_proceso,
      SUM(CASE WHEN e.nombre = 'Resuelto' THEN 1 ELSE 0 END) AS resueltos,
      SUM(CASE WHEN p.nombre = 'Crítica' THEN 1 ELSE 0 END) AS criticos
    FROM tickets t
    JOIN estados e ON e.id = t.estado_id
    JOIN prioridades p ON p.id = t.prioridad_id`
  );

  const [byPriority] = await pool.execute(
    `SELECT p.nombre, COUNT(*) AS total
     FROM tickets t
     JOIN prioridades p ON p.id = t.prioridad_id
     GROUP BY p.nombre
     ORDER BY p.nivel DESC`
  );

  const [byStatus] = await pool.execute(
    `SELECT e.nombre, COUNT(*) AS total
     FROM tickets t
     JOIN estados e ON e.id = t.estado_id
     GROUP BY e.nombre
     ORDER BY e.orden ASC`
  );

  return {
    summary: totals[0],
    byPriority,
    byStatus
  };
}

module.exports = {
  getStats
};
