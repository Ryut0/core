const dashboardRepository = require("../repositories/dashboardRepository");

async function getStats(req, res, next) {
  try {
    const stats = await dashboardRepository.getStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getStats
};
