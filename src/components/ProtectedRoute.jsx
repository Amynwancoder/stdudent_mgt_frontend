
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '../context/AuthContext.jsx';
import LoadingState from './UI/LoadingState.jsx';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <LoadingState message="Verifying your session..." />
      </div>
    );
  }

  // SEND USERS TO THE CORRECT LOGIN PAGE
  if (!isAuthenticated) {
    const isAdminPage = location.pathname.startsWith('/admin');

    return (
      <Navigate
        to={isAdminPage ? '/admin/login' : '/login'}
        state={{ from: location }}
        replace
      />
    );
  }

  // CHECK ALLOWED ROLES
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return (
      <Navigate
        to={isAdmin ? '/admin/dashboard' : '/dashboard'}
        replace
      />
    );
  }

  return children || <Outlet />;
}
