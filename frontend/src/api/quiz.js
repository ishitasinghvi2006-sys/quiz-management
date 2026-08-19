import api from "./client";

export const getQuizzes = (params) => api.get("/admin/quizzes", { params });
export const getQuizById = (id) => api.get(`/admin/quizzes/${id}`);
export const createQuiz = (data) => api.post("/admin/quizzes", data);
export const updateQuiz = (id, data) => api.put(`/admin/quizzes/${id}`, data);
export const updateQuizStatus = (id, status) =>
  api.patch(`/admin/quizzes/${id}/status`, { status });
export const deleteQuiz = (id) => api.delete(`/admin/quizzes/${id}`);
