import api from "./client";

export const getQuestions = (quizId) => api.get(`/admin/quizzes/${quizId}/questions`);
export const createQuestion = (quizId, data) => api.post(`/admin/quizzes/${quizId}/questions`, data);
export const updateQuestion = (id, data) => api.put(`/admin/questions/${id}`, data);
export const deleteQuestion = (id) => api.delete(`/admin/questions/${id}`);
