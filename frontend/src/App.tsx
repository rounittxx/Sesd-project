import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import Dashboard from "./pages/Dashboard";
import DoctorsPage from "./pages/DoctorsPage";
import AppointmentsPage from "./pages/AppointmentsPage";
import BillsPage from "./pages/BillsPage";
import PrescriptionsPage from "./pages/PrescriptionsPage";
import AdminPage from "./pages/AdminPage";
import "./App.css";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="container">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            <Route
              path="/dashboard"
              element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
            />
            <Route
              path="/doctors"
              element={<ProtectedRoute roles={["patient"]}><DoctorsPage /></ProtectedRoute>}
            />
            <Route
              path="/appointments"
              element={<ProtectedRoute><AppointmentsPage /></ProtectedRoute>}
            />
            <Route
              path="/bills"
              element={<ProtectedRoute roles={["patient"]}><BillsPage /></ProtectedRoute>}
            />
            <Route
              path="/prescriptions"
              element={<ProtectedRoute roles={["patient"]}><PrescriptionsPage /></ProtectedRoute>}
            />
            <Route
              path="/admin"
              element={<ProtectedRoute roles={["admin"]}><AdminPage /></ProtectedRoute>}
            />
            <Route path="*" element={<p>Not found</p>} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}
