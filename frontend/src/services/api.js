import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

export const ReportAPI = {
  previewAnalysis: (data) => api.post('/reports/analyze', data),
  submitReport: (data) => api.post('/reports', data),
  getReports: (params) => api.get('/reports', { params }),
  getReportById: (id) => api.get(`/reports/${id}`),
  updateStatus: (id, data) => api.patch(`/reports/${id}/status`, data),
  splitReport: (id, data) => api.post(`/reports/${id}/split`, data)
};

export const ClusterAPI = {
  getClusters: (params) => api.get('/clusters', { params }),
  getClusterById: (id) => api.get(`/clusters/${id}`),
  mergeClusters: (id, data) => api.post(`/clusters/${id}/merge`, data),
  upvoteCluster: (id) => api.post(`/clusters/${id}/upvote`)
};

export const DepartmentAPI = {
  getDepartments: () => api.get('/departments')
};

export const AnalyticsAPI = {
  getAnalytics: () => api.get('/analytics')
};

export const SystemAPI = {
  getHealth: () => api.get('/health'),
  resetDemo: () => api.post('/system/reset-demo')
};

export default api;
