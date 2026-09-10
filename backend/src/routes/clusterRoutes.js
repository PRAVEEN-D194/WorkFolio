import { Router } from 'express';
import {
  getClusters,
  getClusterById,
  mergeClusters,
  upvoteCluster
} from '../controllers/clusterController.js';

const router = Router();

router.get('/', getClusters);
router.get('/:id', getClusterById);
router.post('/:id/merge', mergeClusters);
router.post('/:id/upvote', upvoteCluster);

export default router;
