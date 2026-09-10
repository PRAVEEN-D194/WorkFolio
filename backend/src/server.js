import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import reportRoutes from './routes/reportRoutes.js';
import clusterRoutes from './routes/clusterRoutes.js';
import departmentRoutes from './routes/departmentRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { store } from './db/store.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logger for institutional control room observability
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[HTTP] ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`);
  });
  next();
});

// Root Health & System Info
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'Campus Problem Intelligence (Solution Sailors)',
    lead: 'Praveen D',
    team: ['Praveen D', 'V Sanjith', 'Litheshwaramoorthi S', 'Farhan Sohail J'],
    timestamp: new Date().toISOString(),
    metrics: {
      reportsCount: store.getAllReports().length,
      clustersCount: store.getAllClusters().length,
      departmentsCount: store.getDepartmentStats().length
    }
  });
});

// System reset endpoint (resets seed data to exact clean demo state)
app.post('/api/system/reset-demo', (req, res) => {
  store.seedDefaults();
  res.json({
    success: true,
    message: 'System reset to pristine seed state with 5 Block C Wi-Fi reports.',
    clusters: store.getAllClusters()
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/clusters', clusterRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/analytics', analyticsRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message || 'An unexpected error occurred.'
  });
});

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 Campus Problem Intelligence API running on port ${PORT}`);
  console.log(`   Lead: Praveen D | Team: Solution Sailors`);
  console.log(`   Health Check: http://localhost:${PORT}/api/health`);
  console.log(`=======================================================`);
});
