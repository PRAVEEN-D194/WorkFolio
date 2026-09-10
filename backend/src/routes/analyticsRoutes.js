import { Router } from 'express';
import { getAnalytics } from '../controllers/analyticsController.js';
import { authenticateUser, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

// Admin only: Institutional analytics & multi-signal intelligence metrics
router.get('/', authenticateUser, requireRole('admin'), getAnalytics);

export default router;
