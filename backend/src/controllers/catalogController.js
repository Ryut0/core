const catalogRepository = require("../repositories/catalogRepository");

async function getCatalog(req, res, next) {
  try {
    const data = await catalogRepository.listCatalog(req.params.name);
    res.json(data);
  } catch (error) {
    next(error);
  }
}

module.exports = { getCatalog };
