import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  LogOut,
  LogIn,
  UserPlus,
  User,
  ChevronDown
} from 'lucide-react';

export default function Navbar() {
  const {
    currentRole,
    currentUser,
    user,
    isAuthenticated,
    logout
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
    { label: 'Submit Issue', path: '/student' },
    { label: 'My Reports', path: '/student/my-reports' },
    { label: 'Campus Hotspots', path: '/student/issues' }
  ];

  const staffLinks = [
    { label: 'Dashboard', path: '/staff' },
    { label: 'Assigned Issues', path: '/staff/issues' },
    { label: 'Reports', path: '/staff/reports' }
  ];

  const adminLinks = [
    { label: 'Command Center', path: '/admin' },
    { label: 'Reports', path: '/admin/reports' },
    { label: 'Clusters', path: '/admin/clusters' },
    { label: 'Campus Map', path: '/admin/map' },
    { label: 'Departments', path: '/admin/departments' },
    { label: 'Analytics', path: '/admin/analytics' }
  ];

  const publicLinks = [
    { label: 'Home', path: '/' },
    { label: 'Sign In', path: '/login' },
    { label: 'Sign Up', path: '/signup' }
  ];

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
    <header className="sticky top-3 sm:top-4 z-50 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full transition-all">
      {/* Floating Frosted Glass Bar Container with Smoky Light Blue Border Blur */}
      <div className="floating-nav-container px-4 sm:px-6 py-2 sm:py-2.5 flex items-center justify-between">

        {/* Brand Logo: Clean Modern Typography with the new WorkFolio Logo Mark */}
        <div className="flex items-center space-x-3">
          <Link 
            to="/" 
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center space-x-2.5 group cursor-pointer" 
            title="WorkFolio Home"
          >
            <img
              src="/logo.png"
              alt="WorkFolio Logo"
              className="h-7 w-auto object-contain transition-transform group-hover:scale-105 drop-shadow-2xs"
            />
            <span className="font-heading font-extrabold text-lg sm:text-xl text-[#0F172A] tracking-tight group-hover:text-[#1E2A78] transition-colors">
              WorkFolio
            </span>
          </Link>
        </div>

        {/* Desktop Horizontal Navigation Links */}
        <nav className="hidden md:flex items-center space-x-1 lg:space-x-1.5">
          {currentLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-medium transition-all ${
                  isActive
                    ? 'bg-[#1E2A78] text-white shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-blue-50/70'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: User Profile / Auth Buttons */}
        <div className="flex items-center space-x-2 sm:space-x-3">

          {/* User Profile & Logout Menu OR Login/Signup Buttons */}
          {isAuthenticated || user || localStorage.getItem('cpi_token') ? (
            <div className="relative pl-2 border-l border-slate-200/80" ref={dropdownRef}>
              <button
                onClick={() => setUserDropdownOpen((prev) => !prev)}
                className="flex items-center space-x-2 p-1 rounded-full hover:bg-blue-50/60 transition-colors cursor-pointer"
                aria-expanded={userDropdownOpen}
                aria-label="User account menu"
              >
                <div className="w-8 h-8 rounded-full bg-[#1E2A78] text-white flex items-center justify-center text-xs font-bold font-sans shadow-xs">
                  {currentUser?.name?.charAt(0) || 'U'}
                </div>
                <div className="hidden lg:block text-left leading-none pr-1">
                  <span className="text-xs font-semibold text-slate-800 block truncate max-w-[120px]">
                    {currentUser?.name}
                  </span>
                  <span className="text-[10px] text-slate-500 block mt-0.5 capitalize">
                    {currentUser?.role || currentRole}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {/* Profile Dropdown Menu - Frosted Glass with Smoky Blue Border Blur */}
              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-60 nav-dropdown py-2 z-50 animate-fadeIn text-xs text-slate-800">
                  <div className="px-4 py-2.5 border-b border-slate-200/60 space-y-0.5">
                    <p className="font-semibold text-slate-900 truncate">{currentUser?.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{currentUser?.email}</p>
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-50/80 border border-blue-200/60 text-[#1E2A78] text-[10px] uppercase font-bold mt-1">
                      {currentUser?.role || currentRole}
                    </span>
                  </div>

                  <div className="py-1">
                    <Link
                      to={getBrandHome()}
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center px-4 py-2 text-slate-700 hover:bg-blue-50/70 transition-colors"
                    >
                      <User className="w-3.5 h-3.5 mr-2 text-slate-400" />
                      <span>My Dashboard</span>
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center px-4 py-2 text-rose-600 hover:bg-rose-50 transition-colors text-left cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5 mr-2" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center space-x-2 pl-2 border-l border-slate-200/80">
              <Link
                to="/login"
                className="typography-btn-primary px-4 py-1.5 rounded-full flex items-center space-x-1.5 shadow-xs text-xs"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </Link>
              <Link
                to="/signup"
                className="hidden sm:inline-flex typography-btn-secondary px-4 py-1.5 rounded-full items-center space-x-1.5 text-xs"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Sign Up</span>
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-1.5 text-slate-700 hover:bg-blue-50/70 rounded-full cursor-pointer"
            aria-label="Open mobile navigation"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>

        </div>
      </div>

      {/* Mobile Navigation Dropdown - Frosted Glass with Smoky Blue Border */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-2 p-3 nav-dropdown flex flex-col gap-1.5 animate-fadeIn">
          {currentLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-4 py-2 text-sm font-medium rounded-xl transition-all ${
                  isActive
                    ? 'bg-[#1E2A78] text-white font-semibold'
                    : 'text-slate-700 hover:bg-blue-50/70'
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
              className="mt-1 px-4 py-2 text-sm font-medium text-rose-600 bg-rose-50 border border-rose-100 rounded-xl flex items-center space-x-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
}
