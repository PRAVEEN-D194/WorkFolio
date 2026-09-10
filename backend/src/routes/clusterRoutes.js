import { Router } from 'express';
import {
  getClusters,
  getClusterById,
  mergeClusters,
  upvoteCluster
} from '../controllers/clusterController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

// Authenticated users can view clusters and cluster details
router.get('/', authenticateUser, getClusters);
router.get('/:id', authenticateUser, getClusterById);

// Admin only: Merge clusters
router.post('/:id/merge', authenticateUser, requireRole('admin'), mergeClusters);

// Student / Staff / Admin can upvote
router.post('/:id/upvote', authenticateUser, requireRole('student', 'staff', 'admin'), upvoteCluster);

export default router;
