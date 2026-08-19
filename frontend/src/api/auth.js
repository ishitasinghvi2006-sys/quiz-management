import api from "./client";

// Thin wrappers around the auth endpoints — pages call these instead
// of touching axios directly, so the endpoint paths only live here.
export const registerUser = (data) => api.post("/auth/register", data);
export const loginUser = (data) => api.post("/auth/login", data);
export const logoutUser = () => api.post("/auth/logout");
export const getMe = () => api.get("/auth/me");
export const forgotPassword = (email) => api.post("/auth/forgot-password", { email });
export const resetPassword = (token, password) =>
  api.put(`/auth/reset-password/${token}`, { password });
