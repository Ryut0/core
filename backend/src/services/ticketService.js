const ticketRepository = require("../repositories/ticketRepository");

function generateTicketCode() {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `TCK-${Date.now().toString().slice(-6)}-${n}`;
}

async function getTicketOrFail(id, user) {
  const ticket = await ticketRepository.findById(id, user);
  if (!ticket) {
    const error = new Error("Ticket no encontrado");
    error.status = 404;
    throw error;
  }
  return ticket;
}

async function listTickets(filters, user) {
  return ticketRepository.findAll(filters, user);
}

async function getTicketDetail(id, user) {
  const ticket = await getTicketOrFail(id, user);
  const comments = await ticketRepository.getComments(id, user);
  return { ...ticket, comments };
}

async function createTicket(data, user) {
  const ticketId = await ticketRepository.createTicket({
    codigo: generateTicketCode(),
    titulo: data.titulo,
    descripcion: data.descripcion,
    usuarioId: user.id,
    categoriaId: data.categoriaId,
    prioridadId: data.prioridadId,
    estadoId: 1,
    equipoId: data.equipoId
  });

  return ticketRepository.findById(ticketId, { ...user, rol: "Administrador" });
}

async function updateTicket(id, data, user) {
  const ticket = await getTicketOrFail(id, user);
  if (user.rol === "Empleado" && ticket.usuario_id !== user.id) {
    const error = new Error("No puedes modificar este ticket");
    error.status = 403;
    throw error;
  }

  await ticketRepository.updateTicket(id, data);
  return ticketRepository.findById(id, user);
}

async function removeTicket(id, user) {
  await getTicketOrFail(id, user);
  if (user.rol !== "Administrador") {
    const error = new Error("Solo administrador puede eliminar tickets");
    error.status = 403;
    throw error;
  }
  await ticketRepository.deleteTicket(id);
}

async function changeStatus(id, estadoId, solucion, user) {
  await getTicketOrFail(id, user);
  const closingFields =
    Number(estadoId) === 4
      ? { fechaCierre: new Date(), solucion: solucion || "Caso cerrado" }
      : {};
  await ticketRepository.updateStatus(id, Number(estadoId), closingFields);
  return ticketRepository.findById(id, { ...user, rol: "Administrador" });
}

async function assignTicket(id, userId, user) {
  await getTicketOrFail(id, user);
  await ticketRepository.assignTicket(id, userId);
  return ticketRepository.findById(id, { ...user, rol: "Administrador" });
}

async function createComment(id, mensaje, esInterno, user) {
  await getTicketOrFail(id, user);
  await ticketRepository.addComment(id, user.id, mensaje, esInterno ? 1 : 0);
  return ticketRepository.getComments(id, user);
}

module.exports = {
  listTickets,
  getTicketDetail,
  createTicket,
  updateTicket,
  removeTicket,
  changeStatus,
  assignTicket,
  createComment
};
