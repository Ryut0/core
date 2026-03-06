const ticketService = require("../services/ticketService");

async function listTickets(req, res, next) {
  try {
    const tickets = await ticketService.listTickets(req.query, req.user);
    res.json(tickets);
  } catch (error) {
    next(error);
  }
}

async function getTicketById(req, res, next) {
  try {
    const ticket = await ticketService.getTicketDetail(Number(req.params.id), req.user);
    res.json(ticket);
  } catch (error) {
    next(error);
  }
}

async function createTicket(req, res, next) {
  try {
    const ticket = await ticketService.createTicket(req.body, req.user);
    res.status(201).json(ticket);
  } catch (error) {
    next(error);
  }
}

async function updateTicket(req, res, next) {
  try {
    const ticket = await ticketService.updateTicket(Number(req.params.id), req.body, req.user);
    res.json(ticket);
  } catch (error) {
    next(error);
  }
}

async function deleteTicket(req, res, next) {
  try {
    await ticketService.removeTicket(Number(req.params.id), req.user);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

async function updateStatus(req, res, next) {
  try {
    const ticket = await ticketService.changeStatus(
      Number(req.params.id),
      req.body.estadoId,
      req.body.solucion,
      req.user
    );
    res.json(ticket);
  } catch (error) {
    next(error);
  }
}

async function assignTicket(req, res, next) {
  try {
    const ticket = await ticketService.assignTicket(
      Number(req.params.id),
      req.body.userId,
      req.user
    );
    res.json(ticket);
  } catch (error) {
    next(error);
  }
}

async function addComment(req, res, next) {
  try {
    const comments = await ticketService.createComment(
      Number(req.params.id),
      req.body.mensaje,
      req.body.esInterno,
      req.user
    );
    res.status(201).json(comments);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listTickets,
  getTicketById,
  createTicket,
  updateTicket,
  deleteTicket,
  updateStatus,
  assignTicket,
  addComment
};
