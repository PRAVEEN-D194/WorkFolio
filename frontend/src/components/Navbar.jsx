import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Sun, Moon, RefreshCw, Layers, Shield, User, Activity } from 'lucide-react';

export default function Navbar() {
  const { currentRole, setCurrentRole, theme, toggleTheme, currentUser, resetDemoState } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Admin Navigation Links
  const adminLinks = [
    { label: 'Home', path: '/admin' },
    { label: 'Reports', path: '/admin/reports' },
    { label: 'Clusters', path: '/admin/clusters' },
    { label: 'Map', path: '/admin/map' },
    { label: 'Departments', path: '/admin/departments' },
    { label: 'Analytics', path: '/admin/analytics' }
  ];

  // Student Navigation Links
  const studentLinks = [
    { label: 'Home', path: '/student' },
    { label: 'My Reports', path: '/student/my-reports' },
    { label: 'Issues', path: '/student/issues' }
  ];

  const currentLinks = currentRole === 'Admin' || currentRole === 'Staff' ? adminLinks : studentLinks;

  const handleRoleChange = (e) => {
    const newRole = e.target.value;
    setCurrentRole(newRole);
    if (newRole === 'Student') {
      navigate('/student');
    } else {
      navigate('/admin');
    }
  };

  return (
    <header className="sticky top-0 z-50 nav-glass transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo & Institutional Identifier */}
          <div className="flex items-center space-x-3">
            <Link to={currentRole === 'Student' ? '/student' : '/admin'} className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-input bg-accent flex items-center justify-center text-white font-heading font-bold text-sm shadow-sm">
                CPI
              </div>
              <div>
                <span className="font-heading font-bold text-base tracking-tight text-ink block leading-none">
                  WorkFolio
                </span>
                <span className="text-[11px] font-medium text-ink-muted uppercase tracking-wider block mt-0.5">
                  Solution Sailors
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Single Horizontal Navigation Bar */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {currentLinks.map(link => {
              const isActive = location.pathname === link.path || (link.path !== '/admin' && link.path !== '/student' && location.pathname.startsWith(link.path));
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-3 py-1.5 text-sm font-medium rounded-input transition-colors ${
                    isActive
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
              title="Reset Demo to pristine state (5 C-Block reports)"
              className="p-1.5 text-ink-muted hover:text-ink hover:bg-black/5 dark:hover:bg-white/5 rounded-input transition-colors flex items-center gap-1 text-xs"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden xl:inline">Reset Demo</span>
            </button>

            {/* Role Switcher */}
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
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle light/dark theme"
              className="p-1.5 text-ink-muted hover:text-ink hover:bg-black/5 dark:hover:bg-white/5 rounded-input transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* User Avatar */}
            <div className="flex items-center space-x-2 pl-2 border-l border-border">
              <div className="w-7 h-7 rounded-full bg-border text-ink flex items-center justify-center text-xs font-semibold">
                {currentUser.name.charAt(0)}
              </div>
              <div className="hidden lg:block text-left leading-none">
                <span className="text-xs font-medium text-ink block">{currentUser.name}</span>
                <span className="text-[10px] text-ink-muted block mt-0.5">{currentRole}</span>
              </div>
            </div>

            {/* Mobile Hamburger Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="md:hidden p-1.5 text-ink hover:bg-black/5 dark:hover:bg-white/5 rounded-input"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>

          </div>
        </div>

        {/* Mobile Horizontal / Dropdown Navigation (Strictly NO desktop sidebar) */}
        {mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-border flex flex-wrap gap-2 animate-fadeIn">
            {currentLinks.map(link => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-input ${
                    isActive ? 'bg-accent text-white' : 'text-ink-muted hover:text-ink bg-surface border border-border'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        )}

      </div>
    </header>
  );
}
