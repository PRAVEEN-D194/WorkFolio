import { Router } from 'express';
import {
  previewReportAnalysis,
  submitReport,
  getReports,
  getReportById,
  updateStatus,
  splitReport
} from '../controllers/reportController.js';

const router = Router();

router.post('/analyze', previewReportAnalysis);
router.post('/', submitReport);
router.get('/', getReports);
router.get('/:id', getReportById);
router.patch('/:id/status', updateStatus);
router.post('/:id/split', splitReport);

export default router;
