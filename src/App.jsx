
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';

import AppLayout from './components/Layout/AppLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import { ToastProvider } from './context/ToastContext.jsx';
import { useAuth } from './context/AuthContext.jsx';

import ClassDetailPage from './pages/ClassDetailPage.jsx';
import ClassesPage from './pages/ClassesPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import EnrollmentsPage from './pages/EnrollmentsPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ResultsPage from './pages/ResultsPage.jsx';
import StudentDetailPage from './pages/StudentDetailPage.jsx';
import StudentsPage from './pages/StudentsPage.jsx';
import SubjectsPage from './pages/SubjectsPage.jsx';
import TeachersPage from './pages/TeachersPage.jsx';

import AdminRegisterPage from './pages/AdminRegisterPage.jsx';
import AdminLoginPage from './pages/AdminLoginPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';

// REDIRECT USERS TO THEIR CORRECT DASHBOARD
function DashboardRedirect() {
  const { isAdmin } = useAuth();

  return (
    <Navigate
      to={isAdmin ? '/admin/dashboard' : '/dashboard'}
      replace
    />
  );
}

// NORMAL DASHBOARD
function UserDashboard() {
  const { isAdmin } = useAuth();

  if (isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <DashboardPage />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>

          {/* PUBLIC PAGES */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* ADMIN AUTHENTICATION */}
          <Route
            path="/admin/register"
            element={<AdminRegisterPage />}
          />

          <Route
            path="/admin/login"
            element={<AdminLoginPage />}
          />

          {/* PROTECTED APPLICATION */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            {/* DEFAULT REDIRECT */}
            <Route
              index
              element={<DashboardRedirect />}
            />

            {/* DASHBOARDS */}
            <Route
              path="dashboard"
              element={<UserDashboard />}
            />

            <Route
              path="admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />

            {/* TEACHERS */}
            <Route
              path="teachers"
              element={<TeachersPage />}
            />

            {/* STUDENTS */}
            <Route
              path="students"
              element={<StudentsPage />}
            />

            <Route
              path="students/:id"
              element={<StudentDetailPage />}
            />

            {/* CLASSES */}
            <Route
              path="classes"
              element={<ClassesPage />}
            />

            <Route
              path="classes/:id"
              element={<ClassDetailPage />}
            />

            {/* SUBJECTS */}
            <Route
              path="subjects"
              element={<SubjectsPage />}
            />

            {/* ENROLLMENTS */}
            <Route
              path="enrollments"
              element={<EnrollmentsPage />}
            />

            {/* RESULTS */}
            <Route
              path="results"
              element={<ResultsPage />}
            />

            {/* PROFILE */}
            <Route
              path="profile"
              element={<ProfilePage />}
            />

            {/* NOT FOUND */}
            <Route
              path="*"
              element={<NotFoundPage />}
            />
          </Route>
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}
