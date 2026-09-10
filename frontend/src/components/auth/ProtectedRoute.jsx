import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { currentRole, user, isAuthenticated } = useApp();
  const location = useLocation();

  // If token is missing, redirect to login
  if (!isAuthenticated && !localStorage.getItem('cpi_token') && !localStorage.getItem('cpi_role')) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If specific roles required and current user role does not match
  if (allowedRoles && allowedRoles.length > 0) {
    const activeRole = user?.role || currentRole || 'Student';
    const hasRole = allowedRoles.some(r => r.toLowerCase() === activeRole.toLowerCase());

    if (!hasRole) {
      if (activeRole.toLowerCase() === 'student') {
        return <Navigate to="/student" replace />;
      } else {
        return <Navigate to="/admin" replace />;
      }
    }
  }

  return children;
}
