import api from "./client";

export const startAttempt = (quizId) => api.post(`/student/quizzes/${quizId}/start`);
export const getAttempt = (attemptId) => api.get(`/student/attempts/${attemptId}`);
export const submitAttempt = (attemptId, answers) =>
  api.post(`/student/attempts/${attemptId}/submit`, { answers });
export const getAttemptResult = (attemptId) => api.get(`/student/attempts/${attemptId}/result`);
export const getMyAttempts = () => api.get("/student/attempts");
export const getStudentDashboardStats = () => api.get("/student/dashboard-stats");
