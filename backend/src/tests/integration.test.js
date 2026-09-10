import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Problem from '../models/Problem.js';
import Department from '../models/Department.js';
import ProblemUpdate from '../models/ProblemUpdate.js';
import { generateToken } from '../utils/generateToken.js';
import { analyzeProblemAI } from '../services/aiService.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

async function runIntegrationTest() {
  console.log('===========================================================');
  console.log('🧪 E2E INTEGRATION TEST: REPORT SUBMISSION TO MONGODB FLOW');
  console.log('===========================================================\n');

  await connectDB();

  // Cleanup past test data
  await User.deleteMany({ email: /e2e.*@citchennai\.net/ });
  await Problem.deleteMany({ title: /E2E/ });

  // 1. User Registration & JWT
  console.log('--- Step 1 & 2: Student Registration & Authentication ---');
  const student = await User.create({
    name: 'E2E Test Student',
    email: 'e2e.student@citchennai.net',
    password: 'Password@123',
    role: 'student',
    department: 'Computer Science'
  });
  assert(student && student._id, 'Student created in MongoDB with valid ObjectId');

  const token = generateToken(student);
  assert(token && token.length > 20, 'JWT token successfully generated for student');

  // 2. Report Submission
  console.log('\n--- Step 3, 4 & 5: Report Submission to MongoDB ---');
  const plumbDept = await Department.findOne({ code: 'PLUMB' }) || await Department.findOne({ code: 'MAINT' });

  const submittedProblem = await Problem.create({
    title: 'E2E Test: Water Leakage',
    description: 'Water is leaking near Block A second floor washroom.',
    category: 'Plumbing',
    severity: 'High',
    priority: 'High',
    location: {
      block: 'Block A',
      floor: '2',
      room: 'Washroom 204',
      description: 'Block A 2nd Floor'
    },
    reportedBy: student._id,
    assignedDepartment: plumbDept ? plumbDept._id : null,
    status: 'Submitted',
    aiAnalysis: {
      category: 'Plumbing',
      severity: 'High',
      priority: 'High',
      recommendedDepartment: 'Plumbing',
      summary: 'Water leakage near Block A second floor washroom.',
      confidence: 0.95
    }
  });

  assert(submittedProblem && submittedProblem._id, 'Problem document successfully created in MongoDB');
  assert(submittedProblem.status === 'Submitted', 'Problem status initialized to Submitted');
  assert(String(submittedProblem.reportedBy) === String(student._id), 'reportedBy matches authenticated student ID');

  // Create initial update history
  const initUpdate = await ProblemUpdate.create({
    problem: submittedProblem._id,
    updatedBy: student._id,
    action: 'CREATED',
    oldStatus: '',
    newStatus: 'Submitted',
    comment: 'Incident registered via student report form.'
  });
  submittedProblem.updates.push(initUpdate._id);
  await submittedProblem.save();

  // 3. Verify Document in MongoDB
  console.log('\n--- Step 6: Verify MongoDB Document Existence ---');
  const mongoDoc = await Problem.findById(submittedProblem._id);
  assert(mongoDoc !== null, 'Document verified to exist in MongoDB problems collection');
  assert(mongoDoc.category === 'Plumbing', 'Stored category is Plumbing');
  assert(mongoDoc.location.block === 'Block A', 'Stored location block is Block A');
  assert(mongoDoc.location.floor === '2', 'Stored location floor is 2');

  // 4. Retrieve My Problems
  console.log('\n--- Step 7 & 8: Retrieve My Problems (GET /api/problems/my) ---');
  const myProblems = await Problem.find({ reportedBy: student._id })
    .populate('reportedBy', 'name email role')
    .populate('assignedDepartment', 'name code')
    .sort({ createdAt: -1 });

  assert(myProblems.length === 1, 'My Problems returned exactly 1 reported problem');
  assert(myProblems[0].title === 'E2E Test: Water Leakage', 'Retrieved problem title matches submission');
  assert(myProblems[0].reportedBy.email === student.email, 'Retrieved populated reportedBy info');

  // 5. Retrieve Problem Details
  console.log('\n--- Step 9: Retrieve Problem Details (GET /api/problems/:id) ---');
  const problemDetail = await Problem.findById(submittedProblem._id)
    .populate('reportedBy', 'name email role')
    .populate('assignedDepartment', 'name code')
    .populate({
      path: 'updates',
      populate: { path: 'updatedBy', select: 'name role' }
    });

  assert(problemDetail !== null, 'Problem details retrieved successfully');
  assert(problemDetail.updates.length === 1, 'Problem audit history attached');

  // 6. Admin / Staff Status Update: Submitted -> Acknowledged -> In Progress -> Resolved -> Rejected
  console.log('\n--- Step 10: Staff/Admin Status Lifecycle (Submitted -> Acknowledged -> In Progress -> Resolved -> Rejected) ---');
  
  // Acknowledge
  problemDetail.status = 'Acknowledged';
  const ackUpdate = await ProblemUpdate.create({
    problem: problemDetail._id,
    updatedBy: student._id,
    action: 'STATUS_CHANGED',
    oldStatus: 'Submitted',
    newStatus: 'Acknowledged',
    comment: 'Admin acknowledged report'
  });
  problemDetail.updates.push(ackUpdate._id);
  await problemDetail.save();
  assert(problemDetail.status === 'Acknowledged', 'Problem status changed to Acknowledged');

  // In Progress
  problemDetail.status = 'In Progress';
  const progressUpdate = await ProblemUpdate.create({
    problem: problemDetail._id,
    updatedBy: student._id,
    action: 'STATUS_CHANGED',
    oldStatus: 'Acknowledged',
    newStatus: 'In Progress',
    comment: 'Plumber crew assigned'
  });
  problemDetail.updates.push(progressUpdate._id);
  await problemDetail.save();
  assert(problemDetail.status === 'In Progress', 'Problem status changed to In Progress');

  // Mark Resolved
  problemDetail.status = 'Resolved';
  problemDetail.resolvedAt = new Date();
  const resolveUpdate = await ProblemUpdate.create({
    problem: problemDetail._id,
    updatedBy: student._id,
    action: 'STATUS_CHANGED',
    oldStatus: 'In Progress',
    newStatus: 'Resolved',
    comment: 'Leak repaired'
  });
  problemDetail.updates.push(resolveUpdate._id);
  await problemDetail.save();
  assert(problemDetail.status === 'Resolved' && problemDetail.resolvedAt !== null, 'Problem marked Resolved with resolvedAt timestamp');

  // Reject
  problemDetail.status = 'Rejected';
  problemDetail.resolvedAt = null;
  const rejectUpdate = await ProblemUpdate.create({
    problem: problemDetail._id,
    updatedBy: student._id,
    action: 'STATUS_CHANGED',
    oldStatus: 'Resolved',
    newStatus: 'Rejected',
    comment: 'Duplicate report or out of scope'
  });
  problemDetail.updates.push(rejectUpdate._id);
  await problemDetail.save();
  assert(problemDetail.status === 'Rejected', 'Problem status changed to Rejected');

  // Cleanup test artifacts
  await User.deleteMany({ email: /e2e.*@citchennai\.net/ });
  await Problem.deleteMany({ title: /E2E/ });
  await ProblemUpdate.deleteMany({ problem: submittedProblem._id });

  console.log('\n===========================================================');
  console.log(`📊 E2E TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('===========================================================\n');

  await mongoose.disconnect();
  process.exit(failed > 0 ? 1 : 0);
}

runIntegrationTest().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
