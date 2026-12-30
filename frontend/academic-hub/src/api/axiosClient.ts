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
