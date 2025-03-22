import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login";
import Register from "./components/Register";
import AdminDashboard from "./components/admin/AdminDashboard";
import ManagerDashboard from "./components/manager/ManagerDashboard";
import EmployeeDashboard from "./components/employee/EmployeeDashboard";
import DepartmentsPanel from "./components/DepartmentPanel";
import DesignationsPanel from "./components/DesignationsPanel";
import EmployeeWorkPanel from "./components/EmployeeWorkPanel";
import ProjectManagementPanel from "./components/ProjectManagementPanel";
import AssignProjectPanel from "./components/AssignProjectPanel";
import Profile from "./components/Profile";
import Department from "./components/Department";
import Unauthorized from "./components/Unauthorized";

// ProtectedRoute Component
const ProtectedRoute = ({ allowedRoles, children }) => {
  const userRole = localStorage.getItem("role");

  // If the user's role is not in the allowedRoles list, redirect to unauthorized
  if (!allowedRoles.includes(userRole)) {
    return <Navigate to="/unauthorized" />;
  }

  // Render the children (the protected component) if the role is allowed
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />

        {/* Admin-Only Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/department"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Department />
            </ProtectedRoute>
          }
        />
        <Route
          path="/register"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Register />
            </ProtectedRoute>
          }
        />

        {/* Manager-Only Routes */}
        <Route
          path="/manager/dashboard"
          element={
            <ProtectedRoute allowedRoles={["manager"]}>
              <ManagerDashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin and Manager Routes */}
        <Route
          path="/department"
          element={
            <ProtectedRoute allowedRoles={["admin", "manager"]}>
              <DepartmentsPanel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/designation"
          element={
            <ProtectedRoute allowedRoles={["admin", "manager"]}>
              <DesignationsPanel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employee-work"
          element={
            <ProtectedRoute allowedRoles={["admin", "manager"]}>
              <EmployeeWorkPanel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects-management"
          element={
            <ProtectedRoute allowedRoles={["admin", "manager"]}>
              <ProjectManagementPanel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects"
          element={
            <ProtectedRoute allowedRoles={["admin", "manager"]}>
              <AssignProjectPanel />
            </ProtectedRoute>
          }
        />

        {/* Employee-Only Routes */}
        <Route
          path="/employee/dashboard"
          element={
            <ProtectedRoute allowedRoles={["employee"]}>
              <EmployeeDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employee/profile"
          element={
            <ProtectedRoute allowedRoles={["employee"]}>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Unauthorized Route */}
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Default Route (Redirect to Login if not authenticated) */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;