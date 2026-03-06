const express = require("express");
const userController = require("../controllers/userController");
const authMiddleware = require("../middlewares/authMiddleware");
const { validateProfileUpdate } = require("../middlewares/validationMiddleware");

const router = express.Router();

router.get("/profile", authMiddleware, userController.getProfile);
router.put("/profile", authMiddleware, validateProfileUpdate, userController.updateProfile);

module.exports = router;
