const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");
const catalogController = require("../controllers/catalogController");

const router = express.Router();

router.get("/:name", authMiddleware, catalogController.getCatalog);

module.exports = router;
