import { Router } from 'express';
import {
  previewReportAnalysis,
  submitReport,
  getReports,
  getMyReports,
  getReportById,
  updateStatus,
  splitReport
} from '../controllers/reportController.js';
import { authenticateUser, optionalAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

// Student / Staff / Admin can preview AI analysis & submit reports
router.post('/analyze', optionalAuth, previewReportAnalysis);
router.post('/', authenticateUser, requireRole('student', 'staff', 'admin'), submitReport);

// Student can view their own reports
router.get('/my', authenticateUser, getMyReports);

// Staff and Admin can list reports (Staff is scoped to their department)
router.get('/', authenticateUser, requireRole('staff', 'admin'), getReports);

// Authenticated users can view specific report detail
router.get('/:id', authenticateUser, getReportById);

import { updateProblemStatus, likeProblem } from '../controllers/problemController.js';

// Like Report
router.post('/:id/like', authenticateUser, likeProblem);
router.post('/:id/upvote', authenticateUser, likeProblem);

// Staff and Admin can update status
router.put('/:id/status', authenticateUser, requireRole('staff', 'admin'), updateProblemStatus);
router.patch('/:id/status', authenticateUser, requireRole('staff', 'admin'), updateProblemStatus);

// Admin only: Split report from cluster
router.post('/:id/split', authenticateUser, requireRole('admin'), splitReport);

export default router;

