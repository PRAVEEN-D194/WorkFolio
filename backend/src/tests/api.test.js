import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Problem from '../models/Problem.js';
import Department from '../models/Department.js';
import Notification from '../models/Notification.js';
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

async function runTests() {
  console.log('====================================================');
  console.log('🧪 RUNNING CAMPUS PROBLEM INTELLIGENCE BACKEND TESTS');
  console.log('====================================================\n');

  await connectDB();

  // Clean up any test users from previous test runs
  await User.deleteMany({ email: /test.*@(student|faculty)\.net/ });
  await User.deleteMany({ email: /test.*@gmail\.com/ });
  await Problem.deleteMany({ title: /Test Suite/ });

  // ----------------------------------------------------
  // TEST SUITE 1: ROLE-BASED EMAIL VALIDATION (@student.net & @faculty.net)
  // ----------------------------------------------------
  console.log('--- 1. Role-Based Email Validation & User Model ---');

  // Test 1.1: Student + user@student.net -> ACCEPT
  try {
    const validStudent = await User.create({
      name: 'Test Student One',
      email: 'test.student1@student.net',
      password: 'Password@123',
      role: 'student',
      department: 'CSE'
    });
    assert(validStudent && validStudent.email === 'test.student1@student.net', 'Student + @student.net succeeds');
    
    // Check password hashing
    const fetched = await User.findById(validStudent._id).select('+password');
    assert(fetched.password !== 'Password@123' && fetched.password.startsWith('$2'), 'Password is encrypted using bcryptjs');

    const passMatch = await fetched.comparePassword('Password@123');
    const passMismatch = await fetched.comparePassword('WrongPassword');
    assert(passMatch === true, 'Correct password verification succeeds');
    assert(passMismatch === false, 'Incorrect password verification fails');
  } catch (e) {
    assert(false, `Valid student creation failed: ${e.message}`);
  }

  // Test 1.2: Student + user@faculty.net -> REJECT
  try {
    await User.create({
      name: 'Student Wrong Domain',
      email: 'test.student_wrong@faculty.net',
      password: 'Password@123',
      role: 'student'
    });
    assert(false, 'Student with @faculty.net was unexpectedly accepted');
  } catch (e) {
    assert(e.message.includes('@student.net'), 'Student with @faculty.net rejected with @student.net requirement');
  }

  // Test 1.3: Faculty + user@faculty.net -> ACCEPT
  try {
    const validFaculty = await User.create({
      name: 'Test Faculty Member',
      email: 'test.faculty1@faculty.net',
      password: 'Password@123',
      role: 'staff',
      department: 'Maintenance'
    });
    assert(validFaculty && validFaculty.email === 'test.faculty1@faculty.net', 'Faculty + @faculty.net succeeds');
  } catch (e) {
    assert(false, `Valid faculty creation failed: ${e.message}`);
  }

  // Test 1.4: Faculty + user@student.net -> REJECT
  try {
    await User.create({
      name: 'Faculty Wrong Domain',
      email: 'test.faculty_wrong@student.net',
      password: 'Password@123',
      role: 'staff'
    });
    assert(false, 'Faculty with @student.net was unexpectedly accepted');
  } catch (e) {
    assert(e.message.includes('@faculty.net'), 'Faculty with @student.net rejected with @faculty.net requirement');
  }

  // Test 1.5: Any role + user@gmail.com -> REJECT
  try {
    await User.create({
      name: 'Gmail Student User',
      email: 'test.user@gmail.com',
      password: 'Password@123',
      role: 'student'
    });
    assert(false, 'Student with @gmail.com was unexpectedly accepted');
  } catch (e) {
    assert(e.message.includes('@student.net') || e.message.includes('valid'), 'Student with @gmail.com rejected');
  }

  try {
    await User.create({
      name: 'Gmail Staff User',
      email: 'test.staff@gmail.com',
      password: 'Password@123',
      role: 'staff'
    });
    assert(false, 'Staff with @gmail.com was unexpectedly accepted');
  } catch (e) {
    assert(e.message.includes('@faculty.net') || e.message.includes('valid'), 'Staff with @gmail.com rejected');
  }

  // Test 1.6: Reject duplicate emails
  try {
    await User.create({
      name: 'Duplicate Student User',
      email: 'test.student1@student.net',
      password: 'Password@123',
      role: 'student'
    });
    assert(false, 'Duplicate email was unexpectedly accepted');
  } catch (e) {
    assert(e.code === 11000, 'Duplicate email rejected by unique index');
  }

  // ----------------------------------------------------
  // TEST SUITE 2: JWT TOKEN GENERATION & VERIFICATION
  // ----------------------------------------------------
  console.log('\n--- 2. JWT Authentication & Security ---');
  const studentUser = await User.findOne({ email: 'test.student1@student.net' });
  const token = generateToken(studentUser);
  assert(typeof token === 'string' && token.split('.').length === 3, 'JWT token generated in valid 3-part format');

  // ----------------------------------------------------
  // TEST SUITE 3: AI SERVICE & PROBLEM CLASSIFICATION
  // ----------------------------------------------------
  console.log('\n--- 3. AI Analysis & Heuristic Engine ---');
  const aiTest1 = await analyzeProblemAI(
    'Water pipe leaking',
    'Water is leaking continuously from the pipe near Block B washroom and floor is slippery.',
    'Block B'
  );
  assert(aiTest1.category === 'Plumbing', `AI categorized plumbing issue correctly: ${aiTest1.category}`);
  assert(aiTest1.severity === 'High', `AI assigned severity: ${aiTest1.severity}`);
  assert(aiTest1.recommendedDepartment === 'Plumbing', `AI recommended department: ${aiTest1.recommendedDepartment}`);
  assert(aiTest1.extractedKeywords.length > 0, `AI extracted keywords: ${aiTest1.extractedKeywords.join(', ')}`);

  const aiTest2 = await analyzeProblemAI(
    'Wi-Fi not connecting',
    'Wi-Fi router is down in classroom 204 Block C, students cannot connect.',
    'Block C'
  );
  assert(aiTest2.category === 'Internet & Network', `AI categorized internet issue correctly: ${aiTest2.category}`);
  assert(aiTest2.recommendedDepartment === 'IT Support', `AI recommended department: ${aiTest2.recommendedDepartment}`);

  // ----------------------------------------------------
  // TEST SUITE 4: PROBLEM CREATION, WORKFLOW & UPDATES
  // ----------------------------------------------------
  console.log('\n--- 4. Problem Creation & Audit History ---');
  const maintDept = await Department.findOne({ code: 'PLUMB' }) || await Department.findOne({ code: 'MAINT' });
  
  const testProblem = await Problem.create({
    title: 'Test Suite: Leaking Tap in 2nd Floor Washroom',
    description: 'Tap is constantly dripping water on the second floor of Block A.',
    category: 'Plumbing',
    severity: 'Medium',
    priority: 'Medium',
    location: { block: 'Block A', floor: '2', room: 'Washroom 201' },
    reportedBy: studentUser._id,
    assignedDepartment: maintDept._id,
    status: 'Submitted',
    aiAnalysis: aiTest1
  });

  assert(testProblem && testProblem.status === 'Submitted', 'Problem created with status Submitted');

  // Create update audit entry
  const update1 = await ProblemUpdate.create({
    problem: testProblem._id,
    updatedBy: studentUser._id,
    action: 'CREATED',
    oldStatus: '',
    newStatus: 'Submitted',
    comment: 'Initial report submission'
  });
  testProblem.updates.push(update1._id);
  await testProblem.save();

  assert(testProblem.updates.length === 1, 'Problem audit history recorded initial creation update');

  // ----------------------------------------------------
  // TEST SUITE 5: STATUS LIFECYCLE & RESOLUTION
  // ----------------------------------------------------
  console.log('\n--- 5. Status Transitions & Reopen Flow ---');
  
  // Status -> Under Review -> Assigned -> In Progress -> Resolved
  testProblem.status = 'In Progress';
  const update2 = await ProblemUpdate.create({
    problem: testProblem._id,
    updatedBy: studentUser._id,
    action: 'STATUS_CHANGED',
    oldStatus: 'Submitted',
    newStatus: 'In Progress',
    comment: 'Maintenance crew dispatched'
  });
  testProblem.updates.push(update2._id);
  await testProblem.save();
  assert(testProblem.status === 'In Progress', 'Problem transitioned to In Progress');

  // Mark as Resolved
  testProblem.status = 'Resolved';
  testProblem.resolvedAt = new Date();
  const update3 = await ProblemUpdate.create({
    problem: testProblem._id,
    updatedBy: studentUser._id,
    action: 'STATUS_CHANGED',
    oldStatus: 'In Progress',
    newStatus: 'Resolved',
    comment: 'Tap washer replaced successfully.'
  });
  testProblem.updates.push(update3._id);
  await testProblem.save();
  assert(testProblem.status === 'Resolved' && testProblem.resolvedAt !== null, 'Problem resolved with resolvedAt timestamp set');

  // Reopen flow
  testProblem.status = 'Reopened';
  testProblem.resolvedAt = null;
  const update4 = await ProblemUpdate.create({
    problem: testProblem._id,
    updatedBy: studentUser._id,
    action: 'REOPENED',
    oldStatus: 'Resolved',
    newStatus: 'Reopened',
    comment: 'Tap is dripping again.'
  });
  testProblem.updates.push(update4._id);
  await testProblem.save();
  assert(testProblem.status === 'Reopened' && testProblem.resolvedAt === null, 'Problem reopened successfully and resolvedAt reset');

  // ----------------------------------------------------
  // TEST SUITE 6: NOTIFICATIONS
  // ----------------------------------------------------
  console.log('\n--- 6. Notifications ---');
  const notification = await Notification.create({
    recipient: studentUser._id,
    problem: testProblem._id,
    title: 'Problem Reopened',
    message: 'Your reported problem was reopened for review.',
    type: 'PROBLEM_REOPENED'
  });
  assert(notification && notification.isRead === false, 'Notification created in unread state');

  // Mark as read
  notification.isRead = true;
  await notification.save();
  assert(notification.isRead === true, 'Notification marked as read');

  // ----------------------------------------------------
  // CLEANUP & SUMMARY
  // ----------------------------------------------------
  await User.deleteMany({ email: /test.*@(student|faculty)\.net/ });
  await User.deleteMany({ email: /test.*@gmail\.com/ });
  await Problem.deleteMany({ title: /Test Suite/ });
  await Notification.deleteMany({ _id: notification._id });
  await ProblemUpdate.deleteMany({ problem: testProblem._id });

  console.log('\n====================================================');
  console.log(`📊 TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('====================================================\n');

  await mongoose.disconnect();
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
