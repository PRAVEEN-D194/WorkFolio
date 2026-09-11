import fs from 'fs';
import path from 'path';

const BASE_URL = 'http://localhost:5000/api';

async function runVerification() {
  console.log('=== RUNNING IMAGE UPLOAD & PERSISTENCE VERIFICATION ===\n');

  // 1. Authenticate Student
  console.log('1. Authenticating student...');
  let studentToken;
  try {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'praveen.student@student.net', password: 'password' })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed');
    studentToken = data.token || data.data?.token;
    console.log('✓ Student authenticated successfully');
  } catch (err) {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'praveen.student@student.net', password: 'Student@123' })
    });
    const data = await res.json();
    studentToken = data.token || data.data?.token;
    console.log('✓ Student authenticated with Student@123');
  }

  // 2. Create sample image buffer
  const samplePngBuffer = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
  );

  // 3. Submit Report with Multipart/Form-Data Image File using native FormData & Blob
  console.log('\n2. Submitting Report with real multipart image...');
  const formData = new FormData();
  formData.append('title', 'Library 2nd Floor Access Point Offline');
  formData.append('description', 'Wi-Fi AP blinking red and dropping all student connections continuously');
  formData.append('category', 'Wi-Fi');
  formData.append('severity', 'High');
  formData.append('priority', 'High');
  formData.append('location', JSON.stringify({ block: 'Block C', floor: '2', room: 'Library AP', description: 'Block C' }));
  
  const blob = new Blob([samplePngBuffer], { type: 'image/png' });
  formData.append('images', blob, 'wifi-hardware-alert.png');

  const createRes = await fetch(`${BASE_URL}/problems`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${studentToken}`
    },
    body: formData
  });

  const createData = await createRes.json();
  if (!createRes.ok) {
    throw new Error(`Problem creation failed: ${JSON.stringify(createData)}`);
  }

  const createdProblem = createData.data || createData.problem || createData;
  console.log('✓ Report submitted! Problem ID:', createdProblem._id || createdProblem.id);
  console.log('  Stored images array in response:', JSON.stringify(createdProblem.images));
  
  if (!createdProblem.images || createdProblem.images.length === 0) {
    throw new Error('FAILED: images array is empty on created report!');
  }

  const uploadedImageUrl = typeof createdProblem.images[0] === 'string' ? createdProblem.images[0] : createdProblem.images[0].url;
  console.log('  Uploaded Image URL:', uploadedImageUrl);

  if (!uploadedImageUrl.startsWith('/uploads/')) {
    throw new Error(`FAILED: Image URL "${uploadedImageUrl}" does not start with /uploads/`);
  }

  // 4. Verify Static File Serving for the uploaded image
  console.log('\n3. Verifying static file serving from Express...');
  const staticFileRes = await fetch(`http://localhost:5000${uploadedImageUrl}`);
  if (staticFileRes.ok) {
    const arrayBuf = await staticFileRes.arrayBuffer();
    console.log(`✓ Image successfully served over HTTP (Status: ${staticFileRes.status}, Size: ${arrayBuf.byteLength} bytes)`);
  } else {
    throw new Error(`FAILED to fetch uploaded image over HTTP! Status: ${staticFileRes.status}`);
  }

  // 5. Verify Student GET /api/problems/:id returns the image
  console.log('\n4. Verifying GET /api/problems/:id as Student...');
  const getProblemRes = await fetch(`${BASE_URL}/problems/${createdProblem._id || createdProblem.id}`, {
    headers: { Authorization: `Bearer ${studentToken}` }
  });
  const getData = await getProblemRes.json();
  const fetchedProblem = getData.data || getData.problem || getData;
  const fetchedImg = fetchedProblem.images?.[0]?.url || fetchedProblem.images?.[0];
  console.log('✓ Fetched problem has image URL:', fetchedImg);
  if (fetchedImg !== uploadedImageUrl) {
    throw new Error(`FAILED: Expected ${uploadedImageUrl} but got ${fetchedImg}`);
  }

  // 6. Verify Admin can see the report with the actual image
  console.log('\n5. Verifying Admin access & Staff assignment...');
  const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'praveen.admin@faculty.net', password: 'password' })
  });
  const adminLoginData = await adminLoginRes.json();
  const adminToken = adminLoginData.token || adminLoginData.data?.token;
  console.log('✓ Admin authenticated');

  const adminGetRes = await fetch(`${BASE_URL}/problems/${createdProblem._id || createdProblem.id}`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  const adminGetData = await adminGetRes.json();
  const adminProblem = adminGetData.data || adminGetData.problem || adminGetData;
  console.log('✓ Admin fetched problem, images:', JSON.stringify(adminProblem.images));

  // 7. Admin assigns Staff
  const staffLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'murugesan.staff@faculty.net', password: 'password' })
  });
  const staffLoginData = await staffLoginRes.json();
  const staffToken = staffLoginData.token || staffLoginData.data?.token;
  const staffUser = staffLoginData.user || staffLoginData.data?.user;

  console.log('\n6. Admin assigning problem to Staff...');
  const assignRes = await fetch(`${BASE_URL}/problems/${createdProblem._id || createdProblem.id}/assign`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({ staffId: staffUser._id || staffUser.id, comment: 'Assigned for urgent inspection' })
  });
  const assignData = await assignRes.json();
  console.log('✓ Problem assigned to staff:', assignData.message || 'Success');

  // 8. Staff views assigned problem & verifies image is intact
  console.log('\n7. Staff viewing assigned problem...');
  const staffGetRes = await fetch(`${BASE_URL}/problems/${createdProblem._id || createdProblem.id}`, {
    headers: { Authorization: `Bearer ${staffToken}` }
  });
  const staffGetData = await staffGetRes.json();
  const staffProblem = staffGetData.data || staffGetData.problem || staffGetData;
  const staffImg = staffProblem.images?.[0]?.url || staffProblem.images?.[0];
  console.log('✓ Staff fetched problem has image URL:', staffImg);
  if (staffImg !== uploadedImageUrl) {
    throw new Error(`FAILED: Staff saw different image ${staffImg} instead of ${uploadedImageUrl}`);
  }

  // 9. Staff updates status -> Verify image remains intact
  console.log('\n8. Staff updating status to "In Progress"...');
  await fetch(`${BASE_URL}/problems/${createdProblem._id || createdProblem.id}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${staffToken}`
    },
    body: JSON.stringify({ status: 'In Progress', comment: 'Investigating router hardware on site' })
  });

  const afterStatusRes = await fetch(`${BASE_URL}/problems/${createdProblem._id || createdProblem.id}`, {
    headers: { Authorization: `Bearer ${studentToken}` }
  });
  const afterStatusData = await afterStatusRes.json();
  const afterStatusProblem = afterStatusData.data || afterStatusData.problem || afterStatusData;
  const afterStatusImg = afterStatusProblem.images?.[0]?.url || afterStatusProblem.images?.[0];
  console.log('✓ Status updated. Problem status:', afterStatusProblem.status, '| Image URL:', afterStatusImg);
  if (afterStatusImg !== uploadedImageUrl) {
    throw new Error('FAILED: Image was lost after status update!');
  }

  // 10. Submit a Report WITHOUT an image -> Verify it has empty images array (no fake demo image)
  console.log('\n9. Submitting a Report WITHOUT an image...');
  const noImgRes = await fetch(`${BASE_URL}/problems`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      title: 'Water tap leaking in Chemistry lab',
      description: 'Slow leak from faucet near sink 3',
      category: 'Plumbing',
      severity: 'Medium',
      priority: 'Medium',
      location: { block: 'Science Block', description: 'Science Block' }
    })
  });
  const noImgData = await noImgRes.json();
  const noImgProblem = noImgData.data || noImgData.problem || noImgData;
  console.log('✓ No-image report created. Images array:', JSON.stringify(noImgProblem.images));
  if (noImgProblem.images && noImgProblem.images.length > 0) {
    throw new Error('FAILED: Report submitted without image has demo images assigned!');
  }

  console.log('\n========================================');
  console.log('🎉 ALL IMAGE UPLOAD & PERSISTENCE TESTS PASSED!');
  console.log('========================================\n');
}

runVerification().catch(err => {
  console.error('\n❌ VERIFICATION TEST FAILED:', err.message);
  if (err.cause) console.error('Cause:', err.cause);
  if (err.stack) console.error('Stack:', err.stack);
  process.exit(1);
});
