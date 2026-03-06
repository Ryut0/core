import { apiRequest } from "./api";

export function getTickets(token, query = "") {
  return apiRequest(`/tickets${query ? `?${query}` : ""}`, { token });
}

export function getTicketById(id, token) {
  return apiRequest(`/tickets/${id}`, { token });
}

export function createTicket(payload, token) {
  return apiRequest("/tickets", { method: "POST", body: payload, token });
}

export function updateTicket(id, payload, token) {
  return apiRequest(`/tickets/${id}`, { method: "PUT", body: payload, token });
}

export function deleteTicket(id, token) {
  return apiRequest(`/tickets/${id}`, { method: "DELETE", token });
}

export function updateTicketStatus(id, payload, token) {
  return apiRequest(`/tickets/${id}/status`, {
    method: "PUT",
    body: payload,
    token
  });
}

export function assignTicket(id, payload, token) {
  return apiRequest(`/tickets/${id}/assign`, {
    method: "PUT",
    body: payload,
    token
  });
}

export function addComment(id, payload, token) {
  return apiRequest(`/tickets/${id}/comments`, {
    method: "POST",
    body: payload,
    token
  });
}
