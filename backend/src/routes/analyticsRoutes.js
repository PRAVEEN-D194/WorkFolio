import { Router } from 'express';
import { getAnalytics } from '../controllers/analyticsController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

// Admin only: Institutional analytics & multi-signal intelligence metrics
router.get('/', authenticateUser, requireRole('admin'), getAnalytics);

export default router;
