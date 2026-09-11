import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { currentRole, user, isAuthenticated, loading, notify } = useApp();
  const location = useLocation();

  const token = localStorage.getItem('cpi_token');
  const storedUser = localStorage.getItem('cpi_user');

  // If loading session, show clean "Checking access..." state without flashing protected UI
  if (loading && !user && !storedUser) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex flex-col items-center justify-center p-8 space-y-3 animate-fadeIn">
        <Loader2 className="w-6 h-6 text-accent animate-spin" />
        <span className="text-xs font-mono text-ink-muted">Checking access...</span>
      </div>
    );
  }

  // If not authenticated, redirect to /login
  if (!isAuthenticated || !token || !storedUser || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Active role normalization
  const activeRole = (user?.role || currentRole || localStorage.getItem('cpi_role') || 'Student').toLowerCase();

  // Role validation
  if (allowedRoles && allowedRoles.length > 0) {
    const normalizedAllowed = allowedRoles.map(r => r.toLowerCase());
    const isAuthorized = normalizedAllowed.includes(activeRole);

    if (!isAuthorized) {
      // Small user feedback message as requested in prompt
      notify("You don't have permission to access this page.", 'error');

      // Auto-redirect to authorized dashboard
      if (activeRole === 'student') {
        return <Navigate to="/student" replace />;
      } else if (activeRole === 'staff') {
        return <Navigate to="/staff" replace />;
      } else {
        return <Navigate to="/admin" replace />;
      }
    }
  }

  return children;
}
