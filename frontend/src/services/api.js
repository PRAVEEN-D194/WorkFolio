import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach JWT token to outgoing requests if present, delete header if not
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cpi_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }
  return config;
}, (error) => Promise.reject(error));

// Catch 401 unauthorized errors to clear stale storage if token was rejected
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      if (localStorage.getItem('cpi_token')) {
        localStorage.removeItem('cpi_token');
        localStorage.removeItem('cpi_user');
        localStorage.removeItem('cpi_role');
      }
    }
    return Promise.reject(error);
  }
);

export const AuthAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout')
};

export const ProblemAPI = {
  previewAnalysis: (data) => api.post('/problems/analyze', data),
  createProblem: (data) => api.post('/problems', data, data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {}),
  getMyProblems: () => api.get('/problems/my'),
  getProblems: (params) => api.get('/problems', { params }),
  getProblemById: (id) => api.get(`/problems/${id}`),
  updateStatus: (id, data) => api.put(`/problems/${id}/status`, data),
  assignStaff: (id, data) => api.put(`/problems/${id}/assign`, data),
  assignDepartment: (id, data) => api.put(`/problems/${id}/department`, data),
  reopenProblem: (id, data) => api.put(`/problems/${id}/reopen`, data)
};

export const DepartmentAPI = {
  getDepartments: () => api.get('/departments'),
  createDepartment: (data) => api.post('/departments', data),
  updateDepartment: (id, data) => api.put(`/departments/${id}`, data)
};

export const NotificationAPI = {
  getNotifications: () => api.get('/notifications'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all')
};

export const AdminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getStatistics: () => api.get('/admin/statistics'),
  getProblems: (params) => api.get('/admin/problems', { params }),
  getStaff: () => api.get('/admin/staff')
};

// Backward-compatible Report API mapping directly to real MongoDB endpoints
export const ReportAPI = {
  previewAnalysis: (data) => api.post('/problems/analyze', data),
  submitReport: (data) => api.post('/problems', data),
  getReports: (params) => api.get('/problems', { params }),
  getMyReports: (params) => api.get('/problems/my', { params }),
  getReportById: (id) => api.get(`/problems/${id}`),
  updateStatus: (id, data) => api.put(`/problems/${id}/status`, data),
  splitReport: (id, data) => api.post(`/reports/${id}/split`, data),
  likeReport: (id) => api.post(`/problems/${id}/like`)
};

export const ClusterAPI = {
  getClusters: (params) => api.get('/clusters', { params }),
  getClusterById: (id) => api.get(`/clusters/${id}`),
  mergeClusters: (id, data) => api.post(`/clusters/${id}/merge`, data),
  upvoteCluster: (id) => api.post(`/clusters/${id}/upvote`),
  likeCluster: (id) => api.post(`/clusters/${id}/like`),
  getMyLikes: () => api.get('/clusters/my-likes')
};


export const AnalyticsAPI = {
  getAnalytics: () => api.get('/admin/dashboard')
};

export const SystemAPI = {
  getHealth: () => api.get('/health'),
  resetDemo: () => api.post('/system/reset-demo')
};

export default api;
