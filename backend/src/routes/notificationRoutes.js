import { Router } from 'express';
import {
  getMyNotifications,
  markAsRead,
  markAllAsRead
} from '../controllers/notificationController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', authenticateUser, getMyNotifications);
router.put('/read-all', authenticateUser, markAllAsRead);
router.put('/:id/read', authenticateUser, markAsRead);

export default router;
