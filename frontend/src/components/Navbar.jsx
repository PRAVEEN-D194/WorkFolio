import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Sun,
  Moon,
  RefreshCw,
  LogOut,
  LogIn,
  UserPlus,
  Shield,
  User,
  Wrench,
  ChevronDown
} from 'lucide-react';

export default function Navbar() {
  const {
    currentRole,
    setCurrentRole,
    theme,
    toggleTheme,
    currentUser,
    user,
    isAuthenticated,
    logout,
    resetDemoState
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Active role normalization
  const activeRole = (user?.role || currentRole || 'Student').toLowerCase();

  // Role-Specific Navigation Links
  const studentLinks = [
    { label: 'Home', path: '/student' },
    { label: 'My Reports', path: '/student/my-reports' },
    { label: 'Campus Issues', path: '/student/issues' }
  ];

  const staffLinks = [
    { label: 'Dashboard', path: '/staff' },
    { label: 'Assigned Issues', path: '/staff/issues' },
    { label: 'Reports', path: '/staff/reports' }
  ];

  const adminLinks = [
    { label: 'Home', path: '/admin' },
    { label: 'Reports', path: '/admin/reports' },
    { label: 'Clusters', path: '/admin/clusters' },
    { label: 'Map', path: '/admin/map' },
    { label: 'Departments', path: '/admin/departments' },
    { label: 'Analytics', path: '/admin/analytics' }
  ];

  const publicLinks = [
    { label: 'Home', path: '/' },
    { label: 'Sign In', path: '/login' },
    { label: 'Sign Up', path: '/signup' }
  ];

  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup';

  let currentLinks = [];
  if (!isAuthenticated && !user && !localStorage.getItem('cpi_token')) {
    currentLinks = publicLinks;
  } else if (activeRole === 'admin') {
    currentLinks = adminLinks;
  } else if (activeRole === 'staff') {
    currentLinks = staffLinks;
  } else {
    currentLinks = studentLinks;
  }

  const handleRoleChange = (e) => {
    const newRole = e.target.value;
    setCurrentRole(newRole);
    if (newRole.toLowerCase() === 'student') {
      navigate('/student');
    } else if (newRole.toLowerCase() === 'staff') {
      navigate('/staff');
    } else {
      navigate('/admin');
    }
  };

  const handleLogout = () => {
    setUserDropdownOpen(false);
    logout();
    navigate('/login');
  };

  const getBrandHome = () => {
    if (!isAuthenticated && !user && !localStorage.getItem('cpi_token')) return '/';
    if (activeRole === 'admin') return '/admin';
    if (activeRole === 'staff') return '/staff';
    return '/student';
  };

  return (
    <header className="sticky top-0 z-50 nav-glass transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Brand Logo & Identifier */}
          <div className="flex items-center space-x-3">
            <Link to={getBrandHome()} className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-input bg-accent flex items-center justify-center text-white font-heading font-bold text-sm shadow-sm">
                CPI
              </div>
              <div>
                <span className="font-heading font-bold text-base tracking-tight text-ink block leading-none">
                  WorkFolio
                </span>
                <span className="text-[11px] font-medium text-ink-muted uppercase tracking-wider block mt-0.5">
                  CIT Chennai
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Horizontal Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {currentLinks.map(link => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-3 py-1.5 text-sm font-medium rounded-input transition-colors ${isActive
                      ? 'bg-accent text-white shadow-xs'
                      : 'text-ink-muted hover:text-ink hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Role Selector, Reset Demo, Theme Toggle, User Avatar */}
          <div className="flex items-center space-x-2 sm:space-x-3">

            {/* Reset Demo Quick Action */}
            <button
              onClick={resetDemoState}
              title="Reset Demo state (5 C-Block reports)"
              className="p-1.5 text-ink-muted hover:text-ink hover:bg-black/5 dark:hover:bg-white/5 rounded-input transition-colors flex items-center gap-1 text-xs cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden xl:inline">Reset Demo</span>
            </button>

            {/* Role Switcher (Enabled for demonstration flexibility)
            <div className="relative flex items-center">
              <select
                value={currentRole}
                onChange={handleRoleChange}
                aria-label="Select User Role"
                className="text-xs font-medium bg-surface border border-border text-ink rounded-input px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-accent cursor-pointer pr-6 appearance-none shadow-xs"
              >
                <option value="Student">Student</option>
                <option value="Staff">Staff</option>
                <option value="Admin">Admin</option>
              </select>
              <span className="absolute right-2 pointer-events-none text-ink-muted text-[10px]">▼</span>
            </div> */}

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle light/dark theme"
              className="p-1.5 text-ink-muted hover:text-ink hover:bg-black/5 dark:hover:bg-white/5 rounded-input transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* User Profile & Logout Menu */}
            {isAuthenticated || user || localStorage.getItem('cpi_token') ? (
              <div className="relative pl-2 border-l border-border" ref={dropdownRef}>
                <button
                  onClick={() => setUserDropdownOpen(prev => !prev)}
                  className="flex items-center space-x-2 p-1 rounded-input hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                  aria-expanded={userDropdownOpen}
                >
                  <div className="w-7 h-7 rounded-full bg-accent/20 text-accent flex items-center justify-center text-xs font-bold font-mono">
                    {currentUser?.name?.charAt(0) || 'U'}
                  </div>
                  <div className="hidden lg:block text-left leading-none">
                    <span className="text-xs font-medium text-ink block">{currentUser?.name}</span>
                    <span className="text-[10px] text-ink-muted block mt-0.5 capitalize">
                      {currentUser?.role || currentRole}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-ink-muted hidden sm:block" />
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-surface border border-border rounded-panel shadow-lg py-2 z-50 animate-fadeIn text-xs">
                    <div className="px-3 py-2 border-b border-border/70 space-y-0.5">
                      <p className="font-semibold text-ink truncate">{currentUser?.name}</p>
                      <p className="text-[11px] text-ink-muted truncate">{currentUser?.email}</p>
                      <span className="inline-block px-1.5 py-0.5 rounded-input bg-accent/10 text-accent font-mono text-[10px] uppercase font-bold mt-1">
                        {currentUser?.role || currentRole}
                      </span>
                    </div>

                    <div className="py-1">
                      <Link
                        to={getBrandHome()}
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center px-3 py-2 text-ink hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                      >
                        <User className="w-3.5 h-3.5 mr-2 text-ink-muted" />
                        <span>My Dashboard</span>
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center px-3 py-2 text-signal-high hover:bg-signal-high/10 transition-colors text-left cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5 mr-2" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-1.5 pl-2 border-l border-border">
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-xs font-medium bg-accent text-white rounded-input hover:bg-accent/90 transition-colors flex items-center space-x-1 shadow-2xs"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Login</span>
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="md:hidden p-1.5 text-ink hover:bg-black/5 dark:hover:bg-white/5 rounded-input cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>

          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-border flex flex-wrap gap-2 animate-fadeIn">
            {currentLinks.map(link => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-input ${isActive ? 'bg-accent text-white' : 'text-ink-muted hover:text-ink bg-surface border border-border'
                    }`}
                >
                  {link.label}
                </Link>
              );
            })}
            {isAuthenticated && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="px-3 py-1.5 text-sm font-medium text-signal-high bg-signal-high/10 border border-signal-high/20 rounded-input flex items-center space-x-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            )}
          </div>
        )}

      </div>
    </header>
  );
}
