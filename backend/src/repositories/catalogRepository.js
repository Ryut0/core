const pool = require("../config/db");

async function listCatalog(tableName) {
  const allowed = ["categorias", "prioridades", "estados", "roles"];
  if (!allowed.includes(tableName)) {
    throw new Error("Catálogo no permitido");
  }
  const [rows] = await pool.query(`SELECT * FROM ${tableName} ORDER BY id ASC`);
  return rows;
}

module.exports = {
  listCatalog
};
