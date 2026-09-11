import { Router } from 'express';
import {
  getClusters,
  getClusterById,
  mergeClusters,
  upvoteCluster,
  getMyLikes
} from '../controllers/clusterController.js';
import { authenticateUser, optionalAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

// Clusters and cluster details viewable with optional authentication
router.get('/', optionalAuth, getClusters);
router.get('/my-likes', authenticateUser, getMyLikes);
router.get('/:id', optionalAuth, getClusterById);

// Admin only: Merge clusters
router.post('/:id/merge', authenticateUser, requireRole('admin'), mergeClusters);

// Student / Staff / Admin can like / upvote
router.post('/:id/upvote', authenticateUser, requireRole('student', 'staff', 'admin'), upvoteCluster);
router.post('/:id/like', authenticateUser, requireRole('student', 'staff', 'admin'), upvoteCluster);

export default router;

