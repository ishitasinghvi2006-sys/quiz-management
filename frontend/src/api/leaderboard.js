import api from "./client";

export const getLeaderboard = (params) => api.get("/student/leaderboard", { params });
export const getStudentCategories = () => api.get("/student/categories");