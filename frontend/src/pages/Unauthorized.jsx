import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldAlert, ArrowRight, Lock, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Unauthorized() {
  const { currentRole, currentUser, logout } = useApp();
  const navigate = useNavigate();

  const getDashboardPath = () => {
    const role = (currentRole || currentUser?.role || '').toLowerCase();
    if (role === 'student') return '/student';
    if (role === 'staff') return '/staff';
    return '/admin';
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div className="max-w-md w-full bg-surface border border-border rounded-panel p-8 text-center space-y-6 shadow-sm">
        
        {/* Warning Icon Badge */}
        <div className="w-16 h-16 rounded-full bg-signal-high/10 text-signal-high flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>

        {/* Title & Description */}
        <div className="space-y-2">
          <h1 className="text-2xl font-heading font-bold text-ink tracking-tight">
            Access Restricted
          </h1>
          <p className="text-sm text-ink-muted leading-relaxed">
            You don't have permission to access this page. Your account role (
            <span className="font-mono font-semibold text-accent uppercase">
              {currentUser?.role || currentRole || 'Guest'}
            </span>
            ) does not have the required clearance.
          </p>
        </div>

        {/* Informational Box */}
        <div className="p-3.5 rounded-input bg-bg border border-border text-xs text-ink-muted flex items-start space-x-2 text-left">
          <Lock className="w-4 h-4 flex-shrink-0 text-accent mt-0.5" />
          <span>
            Security policies strictly enforce role-based access to institutional control endpoints.
          </span>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5 pt-2">
          <button
            onClick={() => navigate(getDashboardPath(), { replace: true })}
            className="w-full py-2.5 px-4 rounded-input bg-accent text-white text-xs font-medium hover:bg-accent/90 transition-all flex items-center justify-center space-x-2 shadow-xs cursor-pointer"
          >
            <span>Go to my dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={async () => {
              await logout();
              navigate('/login', { replace: true });
            }}
            className="w-full py-2 px-4 rounded-input bg-surface border border-border text-ink-muted hover:text-ink text-xs font-medium transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign in with different account</span>
          </button>
        </div>

      </div>
    </div>
  );
}
