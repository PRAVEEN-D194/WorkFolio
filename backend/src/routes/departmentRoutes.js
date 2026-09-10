import { Router } from 'express';
import { getDepartments } from '../controllers/departmentController.js';
import { authenticateUser, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

// Staff and Admin can view institutional departments & SLA stats
router.get('/', authenticateUser, requireRole('staff', 'admin'), getDepartments);

export default router;
