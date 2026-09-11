import { Router } from 'express';
import {
  previewAnalysis,
  createProblem,
  getMyProblems,
  getProblems,
  getProblemById,
  updateProblemStatus,
  assignStaff,
  assignDepartment,
  reopenProblem,
  likeProblem
} from '../controllers/problemController.js';
import { authenticateUser, optionalAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

// 1. Preview AI analysis before submitting
router.post('/analyze', optionalAuth, previewAnalysis);

// 2. Student Problem Submission
router.post('/', authenticateUser, requireRole('student', 'staff', 'admin'), createProblem);

// 3. Current User's Complaints History
router.get('/my', authenticateUser, getMyProblems);

// 4. Staff & Admin Listing (Role filtered)
router.get('/', authenticateUser, getProblems);

// 5. Get Problem Details with full audit history
router.get('/:id', authenticateUser, getProblemById);

// 6. Reopen Problem
router.put('/:id/reopen', authenticateUser, reopenProblem);

// 7. Like Problem / Report
router.post('/:id/like', authenticateUser, likeProblem);
router.post('/:id/upvote', authenticateUser, likeProblem);

// 8. Staff/Admin Status Updates
router.put('/:id/status', authenticateUser, requireRole('staff', 'admin'), updateProblemStatus);
router.patch('/:id/status', authenticateUser, requireRole('staff', 'admin'), updateProblemStatus);

// 9. Staff/Admin Staff Assignment
router.put('/:id/assign', authenticateUser, requireRole('staff', 'admin'), assignStaff);

// 10. Admin Department Assignment
router.put('/:id/department', authenticateUser, requireRole('admin'), assignDepartment);

export default router;

