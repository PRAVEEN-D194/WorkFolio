import React, { createContext, useContext, useState, useEffect } from 'react';
import { ClusterAPI, ReportAPI, DepartmentAPI, SystemAPI } from '../services/api';
import authService from '../services/authService';

const AppContext = createContext();

// Pristine Campus Seed Data - Guarantees data visibility even if offline or session is initializing
const DEFAULT_CLUSTERS = [
  {
    id: 'c-wifi-block-c',
    title: 'Block C Wi-Fi Degradation & AP Hardware Faults',
    category: 'Wi-Fi',
    location: 'Block C',
    department_id: 'IT',
    priority_score: 95,
    report_count: 5,
    impact_votes: 14,
    status: 'In Progress',
    operational_notes: 'C-Block 2nd & 3rd floor Cisco Access Points exhibit packet loss over 40%. IT engineering dispatched.',
    priorityBreakdown: { severity: 95, recurrence: 92, impact: 98 }
  },
  {
    id: 'c-hostel-b-water',
    title: 'Hostel B Plumbing Failure & Main Line Water Pressure Outage',
    category: 'Plumbing',
    location: 'Hostel B',
    department_id: 'Maintenance',
    priority_score: 88,
    report_count: 3,
    impact_votes: 22,
    status: 'In Progress',
    operational_notes: 'Underground junction pipeline cracked between Block B and Hostel B pump room. Plumbers actively excavating.',
    priorityBreakdown: { severity: 85, recurrence: 88, impact: 92 }
  },
  {
    id: 'c-main-block-elec',
    title: 'Main Block Electrical Instability & Panel Sparking',
    category: 'Electrical',
    location: 'Main Block',
    department_id: 'Maintenance',
    priority_score: 82,
    report_count: 2,
    impact_votes: 9,
    status: 'Acknowledged',
    operational_notes: 'Substation circuit breaker trips during peak lab operating hours. Subpanel relay replacement scheduled.',
    priorityBreakdown: { severity: 80, recurrence: 82, impact: 85 }
  },
  {
    id: 'c-lib-ac',
    title: 'Library 2nd Floor Central Air Conditioning Fault',
    category: 'HVAC',
    location: 'Library',
    department_id: 'Maintenance',
    priority_score: 74,
    report_count: 1,
    impact_votes: 6,
    status: 'Acknowledged',
    operational_notes: 'Compressor coolant recharge required for central ventilation unit 02.',
    priorityBreakdown: { severity: 70, recurrence: 75, impact: 78 }
  }
];

const DEFAULT_REPORTS = [
  {
    id: 'r-01',
    description: 'No WiFi in Block C 3rd floor lab rooms',
    category: 'Wi-Fi',
    location: 'Block C',
    severity: 95,
    cluster_id: 'c-wifi-block-c',
    department_id: 'IT',
    status: 'Resolved',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    user_name: 'V Sanjith',
    user_email: 'sanjith.student@citchennai.net',
    ai_summary: 'Wi-Fi signal drops completely in Block C 3rd floor labs during class sessions.',
    priority_score: 95
  },
  {
    id: 'r-02',
    description: 'Internet unavailable in C Block corridor and seminar hall',
    category: 'Wi-Fi',
    location: 'Block C',
    severity: 90,
    cluster_id: 'c-wifi-block-c',
    department_id: 'IT',
    status: 'In Progress',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    user_name: 'Litheshwaramoorthi S',
    user_email: 'lithesh.student@citchennai.net',
    ai_summary: 'Gateway timeout when connecting to student portal inside C-Block.',
    priority_score: 92
  },
  {
    id: 'r-03',
    description: 'C Block network has stopped responding completely',
    category: 'Wi-Fi',
    location: 'Block C',
    severity: 92,
    cluster_id: 'c-wifi-block-c',
    department_id: 'IT',
    status: 'In Progress',
    created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
    user_name: 'Farhan Sohail J',
    user_email: 'farhan.student@citchennai.net',
    ai_summary: 'All access points blinking red on C Block 1st floor.',
    priority_score: 94
  },
  {
    id: 'r-04',
    description: 'No internet connection on C Block 3rd floor CSE Lab 4',
    category: 'Wi-Fi',
    location: 'Block C',
    severity: 85,
    cluster_id: 'c-wifi-block-c',
    department_id: 'IT',
    status: 'Reported',
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
    user_name: 'Kavitha R',
    user_email: 'kavitha.student@citchennai.net',
    ai_summary: 'Ethernet switch offline in Lab 4.',
    priority_score: 88
  },
  {
    id: 'r-05',
    description: 'WiFi down since Monday morning in Block C faculty rooms',
    category: 'Wi-Fi',
    location: 'Block C',
    severity: 88,
    cluster_id: 'c-wifi-block-c',
    department_id: 'IT',
    status: 'Reported',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    user_name: 'Anand K',
    user_email: 'anand.student@citchennai.net',
    ai_summary: 'Repeated DHCP assignment errors across faculty desks.',
    priority_score: 90
  },
  {
    id: 'r-06',
    description: 'No water supply in Hostel B 3rd floor restrooms',
    category: 'Plumbing',
    location: 'Hostel B',
    severity: 90,
    cluster_id: 'c-hostel-b-water',
    department_id: 'Maintenance',
    status: 'In Progress',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    user_name: 'Rahul M',
    user_email: 'rahul.student@citchennai.net',
    ai_summary: 'Zero water pressure in overhead tank line servicing 3rd floor.',
    priority_score: 88
  },
  {
    id: 'r-07',
    description: 'Hostel B pipeline leakage near room 304',
    category: 'Plumbing',
    location: 'Hostel B',
    severity: 80,
    cluster_id: 'c-hostel-b-water',
    department_id: 'Maintenance',
    status: 'Acknowledged',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    user_name: 'Dinesh B',
    user_email: 'dinesh.student@citchennai.net',
    ai_summary: 'Continuous water pooling along corridor floor.',
    priority_score: 84
  },
  {
    id: 'r-08',
    description: 'Water pressure zero in Hostel B washrooms',
    category: 'Plumbing',
    location: 'Hostel B',
    severity: 85,
    cluster_id: 'c-hostel-b-water',
    department_id: 'Maintenance',
    status: 'Reported',
    created_at: new Date(Date.now() - 3600000 * 6).toISOString(),
    user_name: 'Manoj S',
    user_email: 'manoj.student@citchennai.net',
    ai_summary: 'Taps running dry across all Hostel B west wing toilets.',
    priority_score: 86
  },
  {
    id: 'r-09',
    description: 'Main Block corridor lights flickering violently',
    category: 'Electrical',
    location: 'Main Block',
    severity: 75,
    cluster_id: 'c-main-block-elec',
    department_id: 'Maintenance',
    status: 'Resolved',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    user_name: 'Suresh P',
    user_email: 'suresh.student@citchennai.net',
    ai_summary: 'Ballast failure causing continuous strobe effect.',
    priority_score: 78
  },
  {
    id: 'r-10',
    description: 'Sparking sound near main panel in Main Block 1st floor',
    category: 'Electrical',
    location: 'Main Block',
    severity: 92,
    cluster_id: 'c-main-block-elec',
    department_id: 'Maintenance',
    status: 'In Progress',
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
    user_name: 'Deepak V',
    user_email: 'deepak.student@citchennai.net',
    ai_summary: 'Burning odor and audible arcing near electrical distribution board.',
    priority_score: 93
  },
  {
    id: 'r-11',
    description: 'Library 2nd floor air conditioning not cooling',
    category: 'HVAC',
    location: 'Library',
    severity: 70,
    cluster_id: 'c-lib-ac',
    department_id: 'Maintenance',
    status: 'Acknowledged',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    user_name: 'Sneha T',
    user_email: 'sneha.student@citchennai.net',
    ai_summary: 'Ambient temperature exceeding 31C in silent study hall.',
    priority_score: 74
  },
  {
    id: 'r-12',
    description: 'Canteen rear waste disposal bin overflowing',
    category: 'Sanitation',
    location: 'Canteen',
    severity: 68,
    cluster_id: null,
    department_id: 'Housekeeping',
    status: 'Reported',
    created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
    user_name: 'Pooja G',
    user_email: 'pooja.student@citchennai.net',
    ai_summary: 'Organic waste overflow near rear kitchen entrance.',
    priority_score: 65
  }
];

// Unified Problem adapter for real MongoDB documents
export function formatProblemToReport(p) {
  if (!p) return null;
  const id = p._id ? String(p._id) : (p.id || String(Math.random()));

  // Location string formatting
  let locationStr = 'Campus';
  if (typeof p.location === 'string') {
    locationStr = p.location;
  } else if (p.location && typeof p.location === 'object') {
    const parts = [
      p.location.block,
      p.location.floor ? `Floor ${p.location.floor}` : '',
      p.location.room,
      p.location.description
    ].filter(Boolean);
    locationStr = parts.length > 0 ? parts.join(' - ') : (p.location.block || 'Campus');
  }

  // Department name formatting
  let deptName = 'Maintenance';
  if (typeof p.assignedDepartment === 'string') {
    deptName = p.assignedDepartment;
  } else if (p.assignedDepartment && p.assignedDepartment.name) {
    deptName = p.assignedDepartment.name;
  } else if (p.department_id) {
    deptName = p.department_id;
  } else if (p.aiAnalysis?.recommendedDepartment) {
    deptName = p.aiAnalysis.recommendedDepartment;
  }

  // Reporter name & email
  let reporterName = 'Student Reporter';
  let reporterEmail = '';
  if (p.reportedBy && typeof p.reportedBy === 'object') {
    reporterName = p.reportedBy.name || reporterName;
    reporterEmail = p.reportedBy.email || '';
  } else if (p.user_name) {
    reporterName = p.user_name;
    reporterEmail = p.user_email || '';
  }

  // Priority score
  const priorityScore = p.priority_score || (
    p.severity === 'Critical' ? 98 :
    p.severity === 'High' ? 88 :
    p.severity === 'Medium' ? 70 : 45
  );

  return {
    _id: id,
    id: id,
    title: p.title || p.description,
    description: p.description || p.title,
    category: p.category || 'Other',
    severity: p.severity || 'Medium',
    priority: p.priority || 'Medium',
    priority_score: priorityScore,
    location: locationStr,
    rawLocation: p.location,
    department_id: deptName,
    assignedDepartment: p.assignedDepartment,
    assignedTo: p.assignedTo,
    status: p.status || 'Submitted',
    created_at: p.createdAt || p.created_at || new Date().toISOString(),
    createdAt: p.createdAt || p.created_at || new Date().toISOString(),
    updatedAt: p.updatedAt || p.updated_at || new Date().toISOString(),
    resolvedAt: p.resolvedAt || null,
    user_name: reporterName,
    user_email: reporterEmail,
    reportedBy: p.reportedBy,
    ai_summary: p.aiAnalysis?.summary || p.ai_summary || p.description,
    aiAnalysis: p.aiAnalysis,
    updates: p.updates || [],
    images: p.images || [],
    cluster_id: p.cluster_id || null,
    clusterTitle: p.clusterTitle || null,
    user_id: p.user_id || (p.reportedBy && (p.reportedBy._id || p.reportedBy.id)) || null
  };
}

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
  
  // Theme: strictly 'light'
  const [theme] = useState('light');

  // Pre-seed with default reports so data is ALWAYS instantly visible
  const [clusters, setClusters] = useState(DEFAULT_CLUSTERS);
  const [reports, setReports] = useState(DEFAULT_REPORTS);
  const [departments, setDepartments] = useState([
    { id: 'IT', name: 'Information Technology & Wi-Fi', head: 'Dr. K. Senthil', workloadLevel: 'High', averageResolutionHours: 4.2, email: 'it.helpdesk@citchennai.net' },
    { id: 'Maintenance', name: 'Campus Maintenance & Electrical', head: 'Er. S. Murugesan', workloadLevel: 'Medium', averageResolutionHours: 8.5, email: 'facilities@citchennai.net' },
    { id: 'Housekeeping', name: 'Sanitation & Hygiene', head: 'Mrs. R. Lakshmi', workloadLevel: 'Low', averageResolutionHours: 2.1, email: 'hygiene@citchennai.net' },
    { id: 'Hostel Administration', name: 'Student Residential Housing', head: 'Prof. V. Rajesh', workloadLevel: 'Medium', averageResolutionHours: 6.0, email: 'hostel.warden@citchennai.net' },
    { id: 'Security / Administration', name: 'Safety & Surveillance Operations', head: 'Capt. M. Balaji', workloadLevel: 'Low', averageResolutionHours: 1.5, email: 'security@citchennai.net' }
  ]);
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
    // Strictly enforce light theme
    document.documentElement.classList.remove('dark');
    localStorage.setItem('cpi_theme', 'light');
  }, []);

  const toggleTheme = () => {
    // Light theme only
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

  // Fast auto-authentication for seamless previewing & demo access
  const ensureSession = async (targetRole = currentRole) => {
    let currentToken = authService.getToken();
    const target = (targetRole || 'Student').toLowerCase();
    const storedUser = authService.getUser();
    const currentUserRole = (storedUser?.role || user?.role || '').toLowerCase();

    // If no token or role mismatch, authenticate with demo account for seamless experience
    if (!currentToken || (currentUserRole && currentUserRole !== target)) {
      const creds = target === 'admin'
        ? { email: 'praveen.admin@citchennai.net', password: 'password' }
        : target === 'staff'
        ? { email: 'murugesan.staff@citchennai.net', password: 'password' }
        : { email: 'praveen.student@citchennai.net', password: 'password' };
      try {
        const res = await authService.login({ ...creds, rememberMe: true });
        if (res.success) {
          setUser(res.user);
          setToken(res.token);
          currentToken = res.token;
        }
      } catch (err) {
        console.warn('Auto-session initialization warning:', err.message);
      }
    }
    return currentToken;
  };

  const refreshData = async () => {
    try {
      setLoading(true);

      // Ensure active token is present so backend identifies the user
      await ensureSession();

      // 1. Fetch Clusters (with MongoDB like status attached)
      try {
        const clusterRes = await ClusterAPI.getClusters();
        const incomingClusters = clusterRes.data?.clusters || (Array.isArray(clusterRes.data) ? clusterRes.data : []);
        if (incomingClusters.length > 0) {
          setClusters(incomingClusters);
        }
      } catch (cErr) {
        // Clusters optional
      }


      // 2. Fetch Real Problems from Backend
      try {
        let fetchedRaw = [];

        try {
          const res = await ReportAPI.getReports();
          fetchedRaw = res.data?.data || res.data?.reports || (Array.isArray(res.data) ? res.data : []);
        } catch (rErr) {
          console.warn('Reports fetch notice:', rErr.message);
        }

        // If empty, try getMyReports
        if (!fetchedRaw || fetchedRaw.length === 0) {
          try {
            const myRes = await ReportAPI.getMyReports();
            fetchedRaw = myRes.data?.data || myRes.data?.reports || (Array.isArray(myRes.data) ? myRes.data : []);
          } catch (mErr) {
            console.warn('MyReports fetch notice:', mErr.message);
          }
        }

        if (Array.isArray(fetchedRaw) && fetchedRaw.length > 0) {
          const formatted = fetchedRaw.map(formatProblemToReport).filter(Boolean);
          setReports(formatted);
        }
      } catch (rErr) {
        console.warn('Problems fetch error:', rErr.message);
      }

      // 3. Fetch Departments from MongoDB
      try {
        const deptRes = await DepartmentAPI.getDepartments();
        const incomingDepts = deptRes.data?.departments || deptRes.data?.data || (Array.isArray(deptRes.data) ? deptRes.data : []);
        if (incomingDepts.length > 0) {
          setDepartments(incomingDepts);
        }
      } catch (dErr) {
        // Safe default departments
      }
    } catch (err) {
      console.error('Failed to refresh data from MongoDB:', err);
    } finally {
      setLoading(false);
    }
  };

  const resetDemoState = async () => {
    try {
      await SystemAPI.resetDemo();
      await refreshData();
      notify('Demo state reset successfully.', 'success');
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
  }, [currentRole]);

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
