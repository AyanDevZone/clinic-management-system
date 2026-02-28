import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { DataProvider } from "./context/DataContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import Appointments from "./pages/Appointments";
import Prescriptions from "./pages/Prescriptions";
import ManageUsers from "./pages/ManageUsers";

export function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <DataProvider>
          <Routes>
            {/* ── Public Routes ────────────────────────────── */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* ── Protected Routes ─────────────────────────── */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Layout><Dashboard /></Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/patients"
              element={
                <ProtectedRoute allowedRoles={["admin", "doctor", "receptionist"]}>
                  <Layout><Patients /></Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/appointments"
              element={
                <ProtectedRoute>
                  <Layout><Appointments /></Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/prescriptions"
              element={
                <ProtectedRoute allowedRoles={["admin", "doctor", "patient"]}>
                  <Layout><Prescriptions /></Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/manage-users"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <Layout><ManageUsers /></Layout>
                </ProtectedRoute>
              }
            />

            {/* ── Catch-all redirect ──────────────────────── */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </DataProvider>
      </AuthProvider>
    </HashRouter>
  );
}
