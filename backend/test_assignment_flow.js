const BASE_URL = 'http://localhost:5000/api';

async function req(url, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const res = await fetch(url, { ...options, headers });
  const data = await res.json();
  if (!res.ok) {
    const error = new Error(data.message || `HTTP ${res.status}`);
    error.data = data;
    throw error;
  }
  return data;
}

async function runTest() {
  console.log('--- STARTING ADMIN -> STAFF REPORT ASSIGNMENT FLOW TEST ---');

  // 1. Log in users
  console.log('1. Logging in users...');
  const adminLogin = await req(`${BASE_URL}/auth/login`, {
    method: 'POST',
    body: JSON.stringify({ email: 'praveen.admin@faculty.net', password: 'password' })
  });
  const adminToken = adminLogin.token;
  console.log('✓ Admin logged in:', adminLogin.user.name);

  const staffALogin = await req(`${BASE_URL}/auth/login`, {
    method: 'POST',
    body: JSON.stringify({ email: 'murugesan.staff@faculty.net', password: 'password' })
  });
  const staffAToken = staffALogin.token;
  const staffAId = staffALogin.user._id || staffALogin.user.id;
  console.log('✓ Staff A logged in:', staffALogin.user.name, staffAId);

  const staffBLogin = await req(`${BASE_URL}/auth/login`, {
    method: 'POST',
    body: JSON.stringify({ email: 'kavitha.staff@faculty.net', password: 'password' })
  });
  const staffBToken = staffBLogin.token;
  const staffBId = staffBLogin.user._id || staffBLogin.user.id;
  console.log('✓ Staff B logged in:', staffBLogin.user.name, staffBId);

  let studentLogin;
  try {
    studentLogin = await req(`${BASE_URL}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email: 'praveen.student@student.net', password: 'Student@123' })
    });
  } catch (e) {
    studentLogin = await req(`${BASE_URL}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email: 'praveen.student@student.net', password: 'password' })
    });
  }
  const studentToken = studentLogin.token;
  console.log('✓ Student logged in:', studentLogin.user.name);

  // 2. Admin retrieves Staff list from MongoDB
  console.log('\n2. Admin fetching staff list from MongoDB...');
  const staffListRes = await req(`${BASE_URL}/admin/staff`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  const staffList = staffListRes.data || staffListRes.staff;
  console.log(`✓ Admin retrieved ${staffList.length} staff members:`, staffList.map(s => `${s.name} (${s.department})`));

  // 3. Student reports 2 problems
  console.log('\n3. Student creating Problem 1 and Problem 2...');
  const prob1Res = await req(`${BASE_URL}/problems`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({
      title: 'Faulty ceiling fan bearing in Classroom 302',
      description: 'High pitched squeaking noise and overheating motor in Classroom 302',
      category: 'Electrical',
      severity: 'High',
      priority: 'High',
      location: { block: 'Block C', floor: '3', room: '302', description: 'Classroom 302' }
    })
  });
  const problem1 = prob1Res.data;
  console.log('✓ Problem 1 created:', problem1._id, problem1.title);

  const prob2Res = await req(`${BASE_URL}/problems`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({
      title: 'Wi-Fi AP beacon lost in Library East Wing',
      description: 'Students unable to associate with eduroam / campus SSID on second floor East Wing',
      category: 'Wi-Fi',
      severity: 'Medium',
      priority: 'Medium',
      location: { block: 'Library', floor: '2', room: 'East Wing', description: 'East Wing Reading Hall' }
    })
  });
  const problem2 = prob2Res.data;
  console.log('✓ Problem 2 created:', problem2._id, problem2.title);

  // 4. Admin sees all problems in MongoDB
  console.log('\n4. Admin fetching all problems...');
  const allProblemsRes = await req(`${BASE_URL}/problems`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  const adminProblems = allProblemsRes.data || allProblemsRes.reports;
  const hasProb1 = adminProblems.some(p => (p._id || p.id) === String(problem1._id));
  const hasProb2 = adminProblems.some(p => (p._id || p.id) === String(problem2._id));
  console.log(`✓ Admin sees Problem 1: ${hasProb1}, Problem 2: ${hasProb2}`);
  if (!hasProb1 || !hasProb2) throw new Error('Admin failed to see newly reported problems');

  // 5. Admin assigns Problem 1 -> Staff A, Problem 2 -> Staff B
  console.log('\n5. Admin assigning Problem 1 -> Staff A, Problem 2 -> Staff B...');
  const assign1Res = await req(`${BASE_URL}/problems/${problem1._id}/assign`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      staffId: staffAId,
      comment: 'Assigned to Electrical maintenance specialist Er. S. Murugesan'
    })
  });
  console.log('✓ Problem 1 assigned to:', assign1Res.data.assignedTo?.name || assign1Res.data.assignedTo);

  const assign2Res = await req(`${BASE_URL}/problems/${problem2._id}/assign`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      staffId: staffBId,
      comment: 'Assigned to IT specialist Kavitha R'
    })
  });
  console.log('✓ Problem 2 assigned to:', assign2Res.data.assignedTo?.name || assign2Res.data.assignedTo);

  // 6. Test Staff A Isolation
  console.log('\n6. Testing Staff A isolation query...');
  const staffAProblemsRes = await req(`${BASE_URL}/problems`, {
    headers: { Authorization: `Bearer ${staffAToken}` }
  });
  const staffAProblems = staffAProblemsRes.data || staffAProblemsRes.reports;
  const staffAHasP1 = staffAProblems.some(p => (p._id || p.id) === String(problem1._id));
  const staffAHasP2 = staffAProblems.some(p => (p._id || p.id) === String(problem2._id));
  console.log(`✓ Staff A sees Problem 1: ${staffAHasP1} (Expected: true)`);
  console.log(`✓ Staff A sees Problem 2: ${staffAHasP2} (Expected: false)`);
  if (!staffAHasP1 || staffAHasP2) {
    throw new Error(`Staff A isolation failed! staffAHasP1=${staffAHasP1}, staffAHasP2=${staffAHasP2}`);
  }

  // 7. Test Staff B Isolation
  console.log('\n7. Testing Staff B isolation query...');
  const staffBProblemsRes = await req(`${BASE_URL}/problems`, {
    headers: { Authorization: `Bearer ${staffBToken}` }
  });
  const staffBProblems = staffBProblemsRes.data || staffBProblemsRes.reports;
  const staffBHasP1 = staffBProblems.some(p => (p._id || p.id) === String(problem1._id));
  const staffBHasP2 = staffBProblems.some(p => (p._id || p.id) === String(problem2._id));
  console.log(`✓ Staff B sees Problem 1: ${staffBHasP1} (Expected: false)`);
  console.log(`✓ Staff B sees Problem 2: ${staffBHasP2} (Expected: true)`);
  if (staffBHasP1 || !staffBHasP2) {
    throw new Error(`Staff B isolation failed! staffBHasP1=${staffBHasP1}, staffBHasP2=${staffBHasP2}`);
  }

  // 8. Staff A updates status to "In Progress"
  console.log('\n8. Staff A updating Problem 1 status to "In Progress"...');
  const statusUpdateRes = await req(`${BASE_URL}/problems/${problem1._id}/status`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${staffAToken}` },
    body: JSON.stringify({
      status: 'In Progress',
      notes: 'Replaced capacitor and inspected wiring harness.'
    })
  });
  console.log('✓ Problem 1 status updated to:', statusUpdateRes.data.status);

  // 9. Admin checks updated status and staff persistence
  console.log('\n9. Admin verifying updated status and staff assignment persistence in MongoDB...');
  const checkProb1 = await req(`${BASE_URL}/problems/${problem1._id}`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  const updatedP1 = checkProb1.data || checkProb1.report;
  console.log('✓ Admin sees Problem 1 status:', updatedP1.status);
  console.log('✓ Admin sees Problem 1 assignedTo:', updatedP1.assignedTo?.name, updatedP1.assignedTo?._id);

  if (updatedP1.status !== 'In Progress' || String(updatedP1.assignedTo?._id || updatedP1.assignedTo) !== String(staffAId)) {
    throw new Error('Problem 1 status/assignment verification failed for Admin');
  }

  console.log('\n======================================================');
  console.log('🎉 ALL ACCEPTANCE CRITERIA AND FLOW VERIFICATIONS PASSED!');
  console.log('======================================================\n');
}

runTest().catch(err => {
  console.error('❌ TEST FAILED:', err.data || err.message);
  process.exit(1);
});
