
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "./components/Layout/AppLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";

import ClassDetailPage from "./pages/ClassDetailPage.jsx";
import ClassesPage from "./pages/ClassesPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import EnrollmentsPage from "./pages/EnrollmentsPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ResultsPage from "./pages/ResultsPage.jsx";
import StudentDetailPage from "./pages/StudentDetailPage.jsx";
import StudentsPage from "./pages/StudentsPage.jsx";
import SubjectsPage from "./pages/SubjectsPage.jsx";
import TeachersPage from "./pages/TeachersPage.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>

          {/* PUBLIC PAGES */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* PROTECTED APPLICATION */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />

            <Route path="dashboard" element={<DashboardPage />} />

            {/* ADMIN ONLY */}
            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
              <Route path="teachers" element={<TeachersPage />} />
              <Route path="enrollments" element={<EnrollmentsPage />} />
            </Route>

            {/* ADMIN AND TEACHER */}
            <Route element={<ProtectedRoute allowedRoles={["admin", "teacher"]} />}>
              <Route path="students" element={<StudentsPage />} />
              <Route path="students/:id" element={<StudentDetailPage />} />
              <Route path="classes" element={<ClassesPage />} />
              <Route path="classes/:id" element={<ClassDetailPage />} />
            </Route>

            {/* ADMIN, TEACHER AND STUDENT */}
            <Route element={<ProtectedRoute allowedRoles={["admin", "teacher", "student"]} />}>
              <Route path="subjects" element={<SubjectsPage />} />
              <Route path="results" element={<ResultsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />

          </Route>

        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}
