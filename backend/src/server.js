import express from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';

import connectDB from './config/db.js';
import { seedInitialData } from './db/seedDepartments.js';

// Import New Mongoose Routes
import authRoutes from './routes/authRoutes.js';
import problemRoutes from './routes/problemRoutes.js';
import departmentRoutes from './routes/departmentRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

// Import Compatibility / Existing Feature Routes
import reportRoutes from './routes/reportRoutes.js';
import clusterRoutes from './routes/clusterRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import { store } from './db/store.js';

// Centralized error middlewares
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

dotenv.config();

// Connect to MongoDB
connectDB()
  .then(() => {
    seedInitialData();
  })
  .catch((err) => {
    console.error('Failed to initialize MongoDB connection:', err.message);
  });

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  credentials: true
}));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Serve static uploads
app.use('/uploads', express.static(path.resolve('uploads')));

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
    database: 'MongoDB / Mongoose Connected',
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
  seedInitialData();
  res.json({
    success: true,
    message: 'System reset to pristine seed state with campus departments and reports.',
    clusters: store.getAllClusters()
  });
});

// Mount Core MongoDB Routes
app.use('/api/auth', authRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

// Mount Compatibility Routes for Existing React Views
app.use('/api/reports', reportRoutes);
app.use('/api/clusters', clusterRoutes);
app.use('/api/analytics', analyticsRoutes);

// Centralized error handling
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 Campus Problem Intelligence API running on port ${PORT}`);
  console.log(`   Lead: Praveen D | Team: Solution Sailors`);
  console.log(`   MongoDB: ${process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campus_problem_intelligence'}`);
  console.log(`   Health Check: http://localhost:${PORT}/api/health`);
  console.log(`=======================================================`);
});

export default app;
