import api from "./client";

export const getPublishedQuizzes = (params) => api.get("/student/quizzes", { params });
export const getPublishedQuizById = (id) => api.get(`/student/quizzes/${id}`);
