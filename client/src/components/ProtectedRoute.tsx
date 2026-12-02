import { Navigate, useLocation } from 'react-router-dom';
import { isRouteAllowed, type Role } from '../config/permissions';
import { PortalRedirect } from './PortalRedirect';
import { useAuth } from '../context/AuthContext';
import type { ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  role: Role;
}

export function ProtectedRoute({ children, role }: ProtectedRouteProps) {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const path = location.pathname;

  // 1. Check Authentication
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location, message: 'Please login to access this page' }} replace />;
  }

  // 2. Check Role-based Access Control
  if (!isRouteAllowed(path, role)) {
    return <PortalRedirect />;
  }

  return <>{children}</>;
}
