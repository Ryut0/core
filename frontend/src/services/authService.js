import { apiRequest } from "./api";

export function login(payload) {
  return apiRequest("/auth/login", { method: "POST", body: payload });
}

export function googleLogin(payload) {
  return apiRequest("/auth/google", { method: "POST", body: payload });
}

export function verify2fa(payload) {
  return apiRequest("/auth/verify-2fa", { method: "POST", body: payload });
}

export function resend2fa(payload) {
  return apiRequest("/auth/resend-2fa", { method: "POST", body: payload });
}

export function register(payload, token) {
  return apiRequest("/auth/register", { method: "POST", body: payload, token });
}

export function logout(token) {
  return apiRequest("/auth/logout", { method: "POST", token });
}

export function getProfile(token) {
  return apiRequest("/users/profile", { token });
}
