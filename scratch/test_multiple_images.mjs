import fs from 'fs';
import path from 'path';

const BASE_URL = 'http://localhost:5000/api';

async function runMultiReportTest() {
  console.log('=== RUNNING MULTI-REPORT IMAGE ISOLATION TEST ===\n');

  // Authenticate student
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'praveen.student@student.net', password: 'password' })
  });
  const data = await res.json();
  const studentToken = data.token || data.data?.token;

  const testCases = [
    { title: 'Wi-Fi AP Router Failure in Block C', category: 'Wi-Fi', filename: 'wifi.png', desc: 'No connectivity on 3rd floor AP' },
    { title: 'Hostel B 2nd Floor Water Pipe Leak', category: 'Plumbing', filename: 'water-leak.png', desc: 'Pipe leaking in washroom B-204' },
    { title: 'Main Block Electrical Circuit Sparking', category: 'Electrical', filename: 'electrical-spark.png', desc: 'Spark observed at breaker box' }
  ];

  const createdIds = [];
  const storedUrls = [];

  for (const tc of testCases) {
    console.log(`Submitting ${tc.title} with ${tc.filename}...`);
    const formData = new FormData();
    formData.append('title', tc.title);
    formData.append('description', tc.desc);
    formData.append('category', tc.category);
    formData.append('severity', 'High');
    formData.append('priority', 'High');
    formData.append('location', JSON.stringify({ block: 'Block C', description: 'Block C' }));

    const dummyBytes = Buffer.from(`IMG_DATA_FOR_${tc.filename}_${Date.now()}`);
    const blob = new Blob([dummyBytes], { type: 'image/png' });
    formData.append('images', blob, tc.filename);

    const postRes = await fetch(`${BASE_URL}/problems`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: formData
    });
    const postData = await postRes.json();
    const prob = postData.data || postData.problem || postData;
    const imgUrl = prob.images?.[0]?.url || prob.images?.[0];

    console.log(`  ✓ Created Report ID: ${prob._id || prob.id} | Image: ${imgUrl}`);
    createdIds.push(prob._id || prob.id);
    storedUrls.push(imgUrl);
  }

  // Ensure all 3 image URLs are distinct and none are demo images
  console.log('\nVerifying distinct URLs and non-demo assignments...');
  const uniqueUrls = new Set(storedUrls);
  if (uniqueUrls.size !== testCases.length) {
    throw new Error(`FAILED: Duplicate image URLs detected across distinct reports! ${JSON.stringify(storedUrls)}`);
  }

  for (const url of storedUrls) {
    if (!url.startsWith('/uploads/')) {
      throw new Error(`FAILED: Image URL "${url}" does not point to real uploads directory!`);
    }
    if (url.includes('unsplash') || url.includes('demo')) {
      throw new Error(`FAILED: Demo or stock image URL detected in real report: "${url}"`);
    }
  }

  console.log('✓ All 3 reports have distinct, valid server-stored images.');
  console.log('\n========================================');
  console.log('🎉 MULTI-IMAGE ISOLATION TEST PASSED!');
  console.log('========================================\n');
}

runMultiReportTest().catch(err => {
  console.error('\n❌ MULTI-REPORT TEST FAILED:', err.message);
  process.exit(1);
});
