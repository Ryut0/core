import { apiRequest } from "./api";

export function getCatalog(name, token) {
  return apiRequest(`/catalogs/${name}`, { token });
}
