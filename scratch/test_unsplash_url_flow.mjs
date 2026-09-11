const BASE_URL = 'http://localhost:5000/api';

async function runUnsplashFlowTest() {
  console.log('=== RUNNING IMAGE URL (UNSPLASH) FLOW VERIFICATION ===\n');

  // 1. Authenticate Student
  console.log('1. Authenticating student...');
  const studentLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'praveen.student@student.net', password: 'password' })
  });
  const studentData = await studentLoginRes.json();
  const studentToken = studentData.token || studentData.data?.token;
  console.log('✓ Student authenticated');

  // 2. Submit Report with Unsplash Image URL
  const testUnsplashUrl = 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80';
  console.log('\n2. Submitting Report with Unsplash Image URL:', testUnsplashUrl);

  const payload = {
    title: 'Block C 3rd Floor Router Firmware Failure',
    description: 'Router flashing amber light and rejecting all student DHCP leases',
    category: 'Wi-Fi',
    severity: 'High',
    priority: 'High',
    location: { block: 'Block C', floor: '3', room: 'Server Room', description: 'Block C' },
    image: testUnsplashUrl,
    images: [testUnsplashUrl]
  };

  const createRes = await fetch(`${BASE_URL}/problems`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`
    },
    body: JSON.stringify(payload)
  });

  const createData = await createRes.json();
  if (!createRes.ok) {
    throw new Error(`Report creation failed: ${JSON.stringify(createData)}`);
  }

  const createdProblem = createData.data || createData.problem || createData;
  console.log('✓ Report submitted! Problem ID:', createdProblem._id || createdProblem.id);
  console.log('  Stored images array:', JSON.stringify(createdProblem.images));

  const storedImageUrl = createdProblem.images?.[0]?.url || createdProblem.images?.[0];
  if (storedImageUrl !== testUnsplashUrl) {
    throw new Error(`FAILED: Expected image URL "${testUnsplashUrl}" but got "${storedImageUrl}"`);
  }
  console.log('✓ Image URL stored accurately in MongoDB');

  // 3. Verify Student GET /api/problems/:id returns the Unsplash URL
  console.log('\n3. Verifying Student GET /api/problems/:id...');
  const getProblemRes = await fetch(`${BASE_URL}/problems/${createdProblem._id || createdProblem.id}`, {
    headers: { Authorization: `Bearer ${studentToken}` }
  });
  const getData = await getProblemRes.json();
  const studentFetched = getData.data || getData.problem || getData;
  const studentImg = studentFetched.images?.[0]?.url || studentFetched.images?.[0];
  if (studentImg !== testUnsplashUrl) {
    throw new Error(`FAILED: Student received wrong image URL: "${studentImg}"`);
  }
  console.log('✓ Student views exact Unsplash URL:', studentImg);

  // 4. Verify Admin GET /api/problems/:id returns the same Unsplash URL
  console.log('\n4. Verifying Admin view and Staff assignment...');
  const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'praveen.admin@faculty.net', password: 'password' })
  });
  const adminData = await adminLoginRes.json();
  const adminToken = adminData.token || adminData.data?.token;

  const adminGetRes = await fetch(`${BASE_URL}/problems/${createdProblem._id || createdProblem.id}`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  const adminProblem = (await adminGetRes.json()).data;
  const adminImg = adminProblem.images?.[0]?.url || adminProblem.images?.[0];
  if (adminImg !== testUnsplashUrl) {
    throw new Error(`FAILED: Admin received wrong image URL: "${adminImg}"`);
  }
  console.log('✓ Admin views exact Unsplash URL:', adminImg);

  // 5. Admin assigns Staff
  const staffLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'murugesan.staff@faculty.net', password: 'password' })
  });
  const staffData = await staffLoginRes.json();
  const staffToken = staffData.token || staffData.data?.token;
  const staffUser = staffData.user || staffData.data?.user;

  await fetch(`${BASE_URL}/problems/${createdProblem._id || createdProblem.id}/assign`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({ staffId: staffUser._id || staffUser.id, comment: 'Assigned to field specialist' })
  });
  console.log('✓ Assigned to staff member');

  // 6. Staff views assigned problem & verifies Unsplash URL is intact
  console.log('\n5. Verifying Staff view & status update...');
  const staffGetRes = await fetch(`${BASE_URL}/problems/${createdProblem._id || createdProblem.id}`, {
    headers: { Authorization: `Bearer ${staffToken}` }
  });
  const staffProblem = (await staffGetRes.json()).data;
  const staffImg = staffProblem.images?.[0]?.url || staffProblem.images?.[0];
  if (staffImg !== testUnsplashUrl) {
    throw new Error(`FAILED: Staff received wrong image URL: "${staffImg}"`);
  }
  console.log('✓ Staff views exact Unsplash URL:', staffImg);

  // 7. Staff updates status to In Progress
  await fetch(`${BASE_URL}/problems/${createdProblem._id || createdProblem.id}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${staffToken}`
    },
    body: JSON.stringify({ status: 'In Progress', comment: 'Replacing network switch' })
  });

  // 8. Final refresh check
  const refreshRes = await fetch(`${BASE_URL}/problems/${createdProblem._id || createdProblem.id}`, {
    headers: { Authorization: `Bearer ${studentToken}` }
  });
  const refreshed = (await refreshRes.json()).data;
  const refreshedImg = refreshed.images?.[0]?.url || refreshed.images?.[0];
  if (refreshedImg !== testUnsplashUrl) {
    throw new Error('FAILED: Image URL was altered after status update!');
  }
  console.log('✓ Status changed to', refreshed.status, '| Unsplash image URL preserved:', refreshedImg);

  // 9. Report with empty Image URL
  console.log('\n6. Submitting Report with empty Image URL...');
  const emptyRes = await fetch(`${BASE_URL}/problems`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      title: 'Classroom 302 Desk Broken',
      description: 'Front row desk leg is wobbly and unstable',
      category: 'Infrastructure',
      severity: 'Low',
      priority: 'Low',
      location: { block: 'Main Block', description: 'Main Block' }
    })
  });
  const emptyProb = (await emptyRes.json()).data;
  console.log('✓ Empty-image report images:', JSON.stringify(emptyProb.images));
  if (emptyProb.images && emptyProb.images.length > 0) {
    throw new Error('FAILED: Empty report has demo images assigned!');
  }

  console.log('\n========================================');
  console.log('🎉 ALL UNSPLASH URL TESTS PASSED!');
  console.log('========================================\n');
}

runUnsplashFlowTest().catch(err => {
  console.error('\n❌ TEST FAILED:', err.message);
  process.exit(1);
});
