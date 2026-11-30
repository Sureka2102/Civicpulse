import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";

// Public pages
import Landing from "./pages/public/Landing";
import Login from "./pages/public/Login";
import Register from "./pages/public/Register";
import ForgotPassword from "./pages/public/ForgotPassword";

// Citizen pages
import CitizenDashboard from "./pages/citizen/CitizenDashboard";
import SubmitComplaint from "./pages/citizen/SubmitComplaint";
import MyComplaints from "./pages/citizen/MyComplaints";
import ComplaintDetail from "./pages/citizen/ComplaintDetail";
import TrackComplaint from "./pages/citizen/TrackComplaint";
import Notifications from "./pages/citizen/Notifications";
import Profile from "./pages/citizen/Profile";

// Officer pages
import OfficerDashboard from "./pages/officer/OfficerDashboard";
import AllComplaints from "./pages/officer/AllComplaints";
import PriorityQueue from "./pages/officer/PriorityQueue";
import CivicTrustReview from "./pages/officer/CivicTrustReview";
import OfficerComplaintDetail from "./pages/officer/OfficerComplaintDetail";
import DepartmentManagement from "./pages/officer/DepartmentManagement";
import OfficerReports from "./pages/officer/OfficerReports";

// Field Worker pages
import WorkerDashboard from "./pages/fieldworker/WorkerDashboard";
import AssignedTasks from "./pages/fieldworker/AssignedTasks";
import UploadProof from "./pages/fieldworker/UploadProof";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminComplaints from "./pages/admin/AdminComplaints";
import AdminDepartments from "./pages/admin/AdminDepartments";
import UsersRoles from "./pages/admin/UsersRoles";
import GISMap from "./pages/admin/GISMap";
import Analytics from "./pages/admin/Analytics";
import AuditLogs from "./pages/admin/AuditLogs";
import SystemSettings from "./pages/admin/SystemSettings";

const ROLE_HOME = {
  citizen: "/citizen/dashboard",
  officer: "/officer/dashboard",
  fieldworker: "/worker/dashboard",
  admin: "/admin/dashboard",
};

function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={ROLE_HOME[user.role] || "/login"} replace />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={user ? <Navigate to={ROLE_HOME[user.role] || "/"} replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to={ROLE_HOME[user.role] || "/"} replace /> : <Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Citizen */}
      <Route path="/citizen/dashboard" element={<ProtectedRoute roles={["citizen"]}><CitizenDashboard /></ProtectedRoute>} />
      <Route path="/citizen/submit" element={<ProtectedRoute roles={["citizen"]}><SubmitComplaint /></ProtectedRoute>} />
      <Route path="/citizen/complaints" element={<ProtectedRoute roles={["citizen"]}><MyComplaints /></ProtectedRoute>} />
      <Route path="/citizen/complaint/:id" element={<ProtectedRoute roles={["citizen"]}><ComplaintDetail /></ProtectedRoute>} />
      <Route path="/citizen/track" element={<ProtectedRoute roles={["citizen"]}><TrackComplaint /></ProtectedRoute>} />
      <Route path="/citizen/notifications" element={<ProtectedRoute roles={["citizen"]}><Notifications /></ProtectedRoute>} />
      <Route path="/citizen/profile" element={<ProtectedRoute roles={["citizen"]}><Profile /></ProtectedRoute>} />

      {/* Officer */}
      <Route path="/officer/dashboard" element={<ProtectedRoute roles={["officer"]}><OfficerDashboard /></ProtectedRoute>} />
      <Route path="/officer/complaints" element={<ProtectedRoute roles={["officer"]}><AllComplaints /></ProtectedRoute>} />
      <Route path="/officer/priority" element={<ProtectedRoute roles={["officer"]}><PriorityQueue /></ProtectedRoute>} />
      <Route path="/officer/civictrust" element={<ProtectedRoute roles={["officer"]}><CivicTrustReview /></ProtectedRoute>} />
      <Route path="/officer/complaint/:id" element={<ProtectedRoute roles={["officer"]}><OfficerComplaintDetail /></ProtectedRoute>} />
      <Route path="/officer/departments" element={<ProtectedRoute roles={["officer"]}><DepartmentManagement /></ProtectedRoute>} />
      <Route path="/officer/reports" element={<ProtectedRoute roles={["officer"]}><OfficerReports /></ProtectedRoute>} />
      <Route path="/officer/profile" element={<ProtectedRoute roles={["officer"]}><Profile /></ProtectedRoute>} />

      {/* Field Worker */}
      <Route path="/worker/dashboard" element={<ProtectedRoute roles={["fieldworker"]}><WorkerDashboard /></ProtectedRoute>} />
      <Route path="/worker/tasks" element={<ProtectedRoute roles={["fieldworker"]}><AssignedTasks /></ProtectedRoute>} />
      <Route path="/worker/inprogress" element={<ProtectedRoute roles={["fieldworker"]}><AssignedTasks /></ProtectedRoute>} />
      <Route path="/worker/completed" element={<ProtectedRoute roles={["fieldworker"]}><AssignedTasks /></ProtectedRoute>} />
      <Route path="/worker/upload" element={<ProtectedRoute roles={["fieldworker"]}><UploadProof /></ProtectedRoute>} />
      <Route path="/worker/profile" element={<ProtectedRoute roles={["fieldworker"]}><Profile /></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin/dashboard" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/complaints" element={<ProtectedRoute roles={["admin"]}><AdminComplaints /></ProtectedRoute>} />
      <Route path="/admin/departments" element={<ProtectedRoute roles={["admin"]}><AdminDepartments /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={["admin"]}><UsersRoles /></ProtectedRoute>} />
      <Route path="/admin/map" element={<ProtectedRoute roles={["admin"]}><GISMap /></ProtectedRoute>} />
      <Route path="/admin/analytics" element={<ProtectedRoute roles={["admin"]}><Analytics /></ProtectedRoute>} />
      <Route path="/admin/audit" element={<ProtectedRoute roles={["admin"]}><AuditLogs /></ProtectedRoute>} />
      <Route path="/admin/settings" element={<ProtectedRoute roles={["admin"]}><SystemSettings /></ProtectedRoute>} />
      <Route path="/admin/profile" element={<ProtectedRoute roles={["admin"]}><Profile /></ProtectedRoute>} />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
