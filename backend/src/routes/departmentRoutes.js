import { Router } from 'express';
import {
  getDepartments,
  createDepartment,
  updateDepartment
} from '../controllers/departmentController.js';
import { authenticateUser, optionalAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

// Public / Authenticated read access
router.get('/', optionalAuth, getDepartments);

// Admin-only management
router.post('/', authenticateUser, requireRole('admin'), createDepartment);
router.put('/:id', authenticateUser, requireRole('admin'), updateDepartment);

export default router;
