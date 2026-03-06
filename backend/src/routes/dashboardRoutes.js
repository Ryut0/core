const express = require("express");
const dashboardController = require("../controllers/dashboardController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");

const router = express.Router();

router.get(
  "/stats",
  authMiddleware,
  roleMiddleware("Administrador", "Soporte"),
  dashboardController.getStats
);

module.exports = router;
