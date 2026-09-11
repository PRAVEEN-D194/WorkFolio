import { Router } from 'express';
import {
  getDashboard,
  getStatistics,
  getAdminProblems,
  getStaffUsers
} from '../controllers/adminController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

// Restrict all /api/admin routes to Admin role
router.use(authenticateUser, requireRole('admin'));

router.get('/dashboard', getDashboard);
router.get('/statistics', getStatistics);
router.get('/problems', getAdminProblems);
router.get('/staff', getStaffUsers);

export default router;
