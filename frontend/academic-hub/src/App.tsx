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
