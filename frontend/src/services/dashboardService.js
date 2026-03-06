import { apiRequest } from "./api";

export function getDashboardStats(token) {
  return apiRequest("/dashboard/stats", { token });
}
