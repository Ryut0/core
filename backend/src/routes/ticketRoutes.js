const express = require("express");
const ticketController = require("../controllers/ticketController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const {
  validateIdParam,
  validateCreateTicket,
  validateUpdateTicket,
  validateUpdateTicketStatus,
  validateAssignTicket,
  validateAddComment
} = require("../middlewares/validationMiddleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/", ticketController.listTickets);
router.get("/:id", validateIdParam, ticketController.getTicketById);
router.post("/", validateCreateTicket, ticketController.createTicket);
router.put("/:id", validateIdParam, validateUpdateTicket, ticketController.updateTicket);
router.delete("/:id", validateIdParam, roleMiddleware("Administrador"), ticketController.deleteTicket);
router.put(
  "/:id/status",
  validateIdParam,
  roleMiddleware("Administrador", "Soporte"),
  validateUpdateTicketStatus,
  ticketController.updateStatus
);
router.put(
  "/:id/assign",
  validateIdParam,
  roleMiddleware("Administrador", "Soporte"),
  validateAssignTicket,
  ticketController.assignTicket
);
router.post("/:id/comments", validateIdParam, validateAddComment, ticketController.addComment);

module.exports = router;
