// ═══════════════════════════════════════════════════════════════════════════════
// FILE: frontend/academic-hub/src/api/adminApi.ts
// ═══════════════════════════════════════════════════════════════════════════════

import axiosClient from "./axiosClient";
import type { AnalyticsOverview, Course, PaginatedResponse, User, Comment } from "../types";

export const adminApi = {
  getAnalytics: () =>
    axiosClient.get<AnalyticsOverview>("/admin/analytics").then(r => r.data),

  // Courses
  getCourses: () =>
    axiosClient.get<Course[]>("/admin/courses").then(r => r.data),
  createCourse: (data: Omit<Course, "id" | "isActive" | "resourceCount">) =>
    axiosClient.post<Course>("/admin/courses", data).then(r => r.data),
  updateCourse: (id: string, data: Partial<Course>) =>
    axiosClient.put(`/admin/courses/${id}`, data),
  deleteCourse: (id: string) =>
    axiosClient.delete(`/admin/courses/${id}`),

  // Resources
  getPendingResources: () =>
    axiosClient.get("/admin/resources/pending").then(r => r.data),
  approveResource: (id: string) =>
    axiosClient.post(`/admin/resources/${id}/approve`),
  rejectResource: (id: string, reason: string) =>
    axiosClient.post(`/admin/resources/${id}/reject`, { reason }),

  // Users
  getUsers: (page = 1, size = 20) =>
    axiosClient.get<PaginatedResponse<User>>(`/admin/users?page=${page}&size=${size}`).then(r => r.data),
  changeRole: (id: string, newRole: string) =>
    axiosClient.patch(`/admin/users/${id}/role`, { newRole }),
  toggleBan: (id: string) =>
    axiosClient.patch(`/admin/users/${id}/ban`),

  // Comments
  getComments: (page = 1, size = 30) =>
    axiosClient.get<PaginatedResponse<Comment>>(`/admin/comments?page=${page}&size=${size}`).then(r => r.data),
  deleteComment: (id: string) =>
    axiosClient.delete(`/admin/comments/${id}`),
};
