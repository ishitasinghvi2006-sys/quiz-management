import api from "./client";

export const getCategories = () => api.get("/admin/categories");
export const createCategory = (data) => api.post("/admin/categories", data);
export const updateCategory = (id, data) => api.put(`/admin/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/admin/categories/${id}`);
export const getCategoryQuizzes = (id) => api.get(`/admin/categories/${id}/quizzes`);
