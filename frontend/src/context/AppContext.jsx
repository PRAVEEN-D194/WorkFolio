import React, { createContext, useContext, useState, useEffect } from 'react';
import { ClusterAPI, ReportAPI, DepartmentAPI, SystemAPI } from '../services/api';

const AppContext = createContext();

export function AppProvider({ children }) {
  // Roles: 'Student' | 'Staff' | 'Admin'
  const [currentRole, setCurrentRole] = useState(() => {
    return localStorage.getItem('cpi_role') || 'Student';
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

  // User Profile based on role
  const currentUser = {
    Student: { name: 'Praveen D', email: 'praveen.student@campus.edu', id: 'u-student-01', dept: 'CSE' },
    Staff: { name: 'Er. S. Murugesan', email: 'murugesan.staff@campus.edu', id: 'u-staff-01', dept: 'Maintenance' },
    Admin: { name: 'Praveen D (Lead Admin)', email: 'praveen.admin@campus.edu', id: 'u-admin-01', dept: 'IT & Infrastructure' }
  }[currentRole];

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
