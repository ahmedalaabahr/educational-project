// ═══════════════════════════════════════════════════════════════════════════════
// FILE: src/AcademicHub.WebAPI/appsettings.json
// ═══════════════════════════════════════════════════════════════════════════════
/*
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Database=AcademicHubDb;Username=postgres;Password=yourpassword"
  },
  "JwtSettings": {
    "SecretKey": "REPLACE_WITH_32+_CHAR_RANDOM_SECRET_KEY_IN_PRODUCTION",
    "Issuer": "AcademicHub.API",
    "Audience": "AcademicHub.Client",
    "AccessTokenExpiryMinutes": "15"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*"
}
*/

// ═══════════════════════════════════════════════════════════════════════════════
// FILE: frontend/academic-hub/src/types/index.ts
// ═══════════════════════════════════════════════════════════════════════════════

export type UserRole = "Student" | "Contributor" | "Admin";
export type ResourceType = "PDF" | "VideoLink" | "ExternalLink" | "Markdown";

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  isBanned: boolean;
  createdAt: string;
  avatarUrl?: string;
}

export interface Course {
  id: string;
  name: string;
  code: string;
  description: string;
  academicYear: 1 | 2 | 3 | 4;
  semester: 1 | 2;
  thumbnailUrl?: string;
  isActive: boolean;
  resourceCount: number;
}

export interface Resource {
  id: string;
  title: string;
  description?: string;
  type: ResourceType;
  filePathOrUrl: string;
  fileSizeBytes?: number;
  totalDownloads: number;
  isApproved: boolean;
  isRejected: boolean;
  rejectionReason?: string;
  orderIndex: number;
  courseId: string;
  uploadedById: string;
  uploadedBy: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  text: string;
  isDeleted: boolean;
  userId: string;
  author: string;
  authorEmail: string;
  resourceId: string;
  resourceTitle: string;
  courseName: string;
  createdAt: string;
}

export interface AnalyticsOverview {
  totalStudents: number;
  totalContribs: number;
  totalCourses: number;
  pendingReviews: number;
  totalResources: number;
  topDownloaded: {
    id: string;
    title: string;
    totalDownloads: number;
    courseName: string;
  }[];
  topContributors: {
    userId: string;
    userName: string;
    uploadsCount: number;
  }[];
}

export interface PaginatedResponse<T> {
  total: number;
  page: number;
  size: number;
  data: T[];
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}

// ═══════════════════════════════════════════════════════════════════════════════
// FILE: frontend/academic-hub/src/api/axiosClient.ts
// ═══════════════════════════════════════════════════════════════════════════════

import axios from "axios";

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:5000/api",
  withCredentials: true, // Send HTTP-only cookies automatically
  headers: { "Content-Type": "application/json" },
});

// Intercept 401 — attempt silent token refresh, then retry
axiosClient.interceptors.response.use(
  res => res,
  async err => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        await axiosClient.post("/auth/refresh");
        return axiosClient(original);
      } catch {
        // Refresh failed — redirect to login
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

export default axiosClient;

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

// ═══════════════════════════════════════════════════════════════════════════════
// FILE: frontend/academic-hub/tailwind.config.ts
// ═══════════════════════════════════════════════════════════════════════════════

/*
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./index.html", "./src/**\/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Custom neon accents on top of Zinc base
        "neon-cyan":   { DEFAULT: "#22d3ee", 400: "#22d3ee", 500: "#06b6d4" },
        "neon-purple": { DEFAULT: "#a78bfa", 400: "#a78bfa", 500: "#7c3aed" },
        "neon-emerald":{ DEFAULT: "#34d399", 400: "#34d399", 500: "#10b981" },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-in-out",
        "slide-up": "slideUp 0.25s ease-out",
      },
      keyframes: {
        fadeIn:  { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "translateY(0)" } },
      },
    },
  },
  plugins: [],
};

export default config;
*/

// ═══════════════════════════════════════════════════════════════════════════════
// FILE: frontend/academic-hub/package.json (key dependencies)
// ═══════════════════════════════════════════════════════════════════════════════

/*
{
  "name": "academic-hub",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev":     "vite",
    "build":   "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react":               "^18.3.0",
    "react-dom":           "^18.3.0",
    "react-router-dom":    "^6.26.0",
    "axios":               "^1.7.7",
    "zustand":             "^4.5.5",
    "recharts":            "^2.12.7",
    "@tanstack/react-query":"^5.51.23",
    "react-hook-form":     "^7.53.0",
    "zod":                 "^3.23.8",
    "@hookform/resolvers":  "^3.9.0",
    "lucide-react":        "^0.441.0",
    "clsx":                "^2.1.1",
    "tailwind-merge":      "^2.5.2"
  },
  "devDependencies": {
    "@types/react":        "^18.3.3",
    "@types/react-dom":    "^18.3.0",
    "@vitejs/plugin-react":"^4.3.1",
    "typescript":          "^5.5.3",
    "tailwindcss":         "^3.4.10",
    "autoprefixer":        "^10.4.20",
    "postcss":             "^8.4.41",
    "vite":                "^5.4.1"
  }
}
*/

// ═══════════════════════════════════════════════════════════════════════════════
// FILE: frontend/academic-hub/src/components/common/ProtectedRoute.tsx
// ═══════════════════════════════════════════════════════════════════════════════

import { Navigate, Outlet } from "react-router-dom";
import type { UserRole } from "../../types";

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  userRole?: UserRole;
}

export function ProtectedRoute({ allowedRoles, userRole }: ProtectedRouteProps) {
  if (!userRole) {
    return <Navigate to="/login" replace />;
  }
  if (!allowedRoles.includes(userRole)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return <Outlet />;
}

// ═══════════════════════════════════════════════════════════════════════════════
// FILE: frontend/academic-hub/src/App.tsx
// ═══════════════════════════════════════════════════════════════════════════════

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./components/common/ProtectedRoute";
import AdminDashboard from "./pages/admin/AdminDashboard";
import CourseManagement from "./pages/admin/CourseManagement";

// Replace with real auth state from Zustand store
const useAuthStore = () => ({ user: { role: "Admin" as const } });

function App() {
  const { user } = useAuthStore();

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login"    element={<div>Login Page</div>} />
        <Route path="/register" element={<div>Register Page</div>} />

        {/* Admin only */}
        <Route element={<ProtectedRoute allowedRoles={["Admin"]} userRole={user?.role} />}>
          <Route path="/admin"                element={<AdminDashboard />} />
          <Route path="/admin/courses"        element={<CourseManagement />} />
          <Route path="/admin/users"          element={<div>User Management</div>} />
          <Route path="/admin/content"        element={<div>Content Moderation</div>} />
          <Route path="/admin/comments"       element={<div>Comment Moderation</div>} />
        </Route>

        {/* Contributor + Admin */}
        <Route element={<ProtectedRoute allowedRoles={["Admin", "Contributor"]} userRole={user?.role} />}>
          <Route path="/upload" element={<div>Upload Resource</div>} />
        </Route>

        {/* All authenticated users */}
        <Route element={<ProtectedRoute allowedRoles={["Admin", "Contributor", "Student"]} userRole={user?.role} />}>
          <Route path="/"         element={<Navigate to="/courses" />} />
          <Route path="/courses"  element={<div>Courses Page</div>} />
          <Route path="/courses/:id" element={<div>Course Detail</div>} />
        </Route>

        <Route path="/unauthorized" element={<div>403 – Access Denied</div>} />
        <Route path="*"             element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
