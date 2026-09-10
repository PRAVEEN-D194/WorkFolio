import React, { createContext, useContext, useState, useEffect } from 'react';
import { ClusterAPI, ReportAPI, DepartmentAPI, SystemAPI } from '../services/api';
import authService from '../services/authService';

const AppContext = createContext();

export function AppProvider({ children }) {
  // Authentication & Session State
  const [user, setUser] = useState(() => {
    return authService.getUser();
  });

  const [token, setToken] = useState(() => {
    return authService.getToken();
  });

  // Roles: 'Student' | 'Staff' | 'Admin'
  const [currentRole, setCurrentRole] = useState(() => {
    return localStorage.getItem('cpi_role') || (authService.getUser()?.role) || 'Student';
  });
  
  // Theme: 'light' | 'dark'
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('cpi_theme') || 'light';
  });

  const [clusters, setClusters] = useState([]);
  const [reports, setReports] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeNotification, setActiveNotification] = useState(null);

  // Fallback preset profiles for fast previewing
  const defaultProfiles = {
    Student: { name: 'Praveen D', email: 'praveen.student@citchennai.net', id: 'u-student-01', dept: 'CSE' },
    Staff: { name: 'Er. S. Murugesan', email: 'murugesan.staff@citchennai.net', id: 'u-staff-01', dept: 'Maintenance' },
    Admin: { name: 'Praveen D (Lead Admin)', email: 'praveen.admin@citchennai.net', id: 'u-admin-01', dept: 'IT & Infrastructure' }
  };

  // Active user profile based on authenticated user or active role
  const currentUser = user || defaultProfiles[currentRole] || defaultProfiles.Student;

  useEffect(() => {
    localStorage.setItem('cpi_role', currentRole);
  }, [currentRole]);

  useEffect(() => {
    localStorage.setItem('cpi_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Auth Operations
  const login = async (credentials) => {
    const result = await authService.login(credentials);
    if (result.success) {
      setUser(result.user);
      setToken(result.token);
      if (result.user.role) {
        setCurrentRole(result.user.role);
      }
    }
    return result;
  };

  const signup = async (userData) => {
    const result = await authService.register(userData);
    if (result.success) {
      setUser(result.user);
      setToken(result.token);
      if (result.user.role) {
        setCurrentRole(result.user.role);
      }
    }
    return result;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setToken(null);
    setCurrentRole('Student');
    notify('You have been logged out.', 'info');
  };

  const refreshData = async () => {
    try {
      setLoading(true);
      const [clusterRes, reportRes, deptRes] = await Promise.all([
        ClusterAPI.getClusters(),
        ReportAPI.getReports(),
        DepartmentAPI.getDepartments()
      ]);
      setClusters(clusterRes.data.clusters || []);
      setReports(reportRes.data.reports || []);
      setDepartments(deptRes.data.departments || []);
    } catch (err) {
      console.error('Failed to refresh data:', err);
    } finally {
      setLoading(false);
    }
  };

  const resetDemoState = async () => {
    try {
      await SystemAPI.resetDemo();
      await refreshData();
      notify('Demo state reset to pristine 5 C-Block reports.', 'success');
    } catch (err) {
      notify('Failed to reset demo state.', 'error');
    }
  };

  const notify = (message, type = 'info') => {
    setActiveNotification({ message, type });
    setTimeout(() => {
      setActiveNotification(null);
    }, 4000);
  };

  useEffect(() => {
    refreshData();
  }, []);

  return (
    <AppContext.Provider value={{
      user,
      token,
      isAuthenticated: !!token || !!user,
      login,
      signup,
      logout,
      currentRole,
      setCurrentRole,
      theme,
      toggleTheme,
      currentUser,
      clusters,
      reports,
      departments,
      loading,
      refreshData,
      resetDemoState,
      notify,
      activeNotification
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export const useAuth = useApp;
