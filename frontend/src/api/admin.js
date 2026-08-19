import api from "./client";

export const getDashboardStats = () => api.get("/admin/stats");

export const getStudents = (params) => api.get("/admin/students", { params });

export const getStudentById = (id) => api.get(`/admin/students/${id}`);

export const updateStudentStatus = (id, status) =>
  api.patch(`/admin/students/${id}/status`, { status });

export const deleteStudent = (id) => api.delete(`/admin/students/${id}`);
