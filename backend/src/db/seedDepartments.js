import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import Department from '../models/Department.js';
import User from '../models/User.js';

dotenv.config();

export const INITIAL_DEPARTMENTS = [
  { name: 'Maintenance', code: 'MAINT', description: 'General civil and campus infrastructure maintenance' },
  { name: 'Electrical', code: 'ELEC', description: 'Power systems, lighting, substations, and equipment repairs' },
  { name: 'Plumbing', code: 'PLUMB', description: 'Water pipelines, washrooms, drainage, and water supply' },
  { name: 'IT Support', code: 'ITS', description: 'Campus Wi-Fi, lab networks, servers, and digital infrastructure' },
  { name: 'Housekeeping', code: 'HOUSE', description: 'Sanitation, cleanliness, waste management, and campus hygiene' },
  { name: 'Security', code: 'SEC', description: 'Campus safety, surveillance, gate control, and emergency response' },
  { name: 'Transport', code: 'TRANS', description: 'College buses, campus vehicles, and parking management' },
  { name: 'Administration', code: 'ADMIN', description: 'Institutional administration and general student affairs' },
  { name: 'Hostel', code: 'HOSTEL', description: 'Hostel rooms, dining mess, and residential student facilities' },
  { name: 'Academic', code: 'ACAD', description: 'Smart classrooms, lecture halls, and academic lab facilities' },
  { name: 'Library', code: 'LIB', description: 'Central library, digital library systems, and reading halls' }
];

export async function seedInitialData() {
  try {
    await connectDB();

    console.log('🌱 Starting institutional seed process...');

    // 1. Seed Departments
    for (const dept of INITIAL_DEPARTMENTS) {
      const existing = await Department.findOne({
        $or: [{ name: dept.name }, { code: dept.code }]
      });

      if (!existing) {
        await Department.create(dept);
        console.log(`  ✓ Department created: ${dept.name} (${dept.code})`);
      } else {
        console.log(`  - Department already exists: ${dept.name}`);
      }
    }

    // 2. Ensure initial seed admin user exists for testing/setup
    const adminEmails = ['admin@faculty.net', 'praveen.admin@faculty.net'];
    for (const email of adminEmails) {
      let adminUser = await User.findOne({ email });
      if (!adminUser) {
        await User.create({
          name: email.startsWith('praveen') ? 'Praveen D (Lead Admin)' : 'Lead Institutional Admin',
          email,
          password: 'password',
          role: 'admin',
          department: 'Administration'
        });
        console.log(`  ✓ Default Admin created: ${email}`);
      }
    }

    // 3. Ensure initial seed staff users exist
    const staffSeeds = [
      { name: 'Er. S. Murugesan', email: 'murugesan.staff@faculty.net', role: 'staff', department: 'Maintenance' },
      { name: 'Kavitha R', email: 'kavitha.staff@faculty.net', role: 'staff', department: 'IT Support' },
      { name: 'Dr. K. Senthil', email: 'senthil.staff@faculty.net', role: 'staff', department: 'Electrical' }
    ];

    for (const s of staffSeeds) {
      let staffUser = await User.findOne({ email: s.email });
      if (!staffUser) {
        await User.create({
          name: s.name,
          email: s.email,
          password: 'password',
          role: s.role,
          department: s.department
        });
        console.log(`  ✓ Default Staff created: ${s.email} (password: password)`);
      }
    }

    // 4. Ensure initial seed student user exists
    const studentEmail = 'praveen.student@student.net';
    let studentUser = await User.findOne({ email: studentEmail });
    if (!studentUser) {
      studentUser = await User.create({
        name: 'Praveen D',
        email: studentEmail,
        password: 'Student@123',
        role: 'student',
        department: 'Computer Science'
      });
      console.log(`  ✓ Default Student created: ${studentEmail} (password: Student@123)`);
    }

    // 5. Seed initial problems in MongoDB if collection is empty
    const Problem = (await import('../models/Problem.js')).default;
    const ProblemUpdate = (await import('../models/ProblemUpdate.js')).default;
    
    const problemCount = await Problem.countDocuments();
    if (problemCount === 0 && studentUser) {
      console.log('🌱 Seeding initial campus problem documents in MongoDB...');
      const itDept = await Department.findOne({ code: 'ITS' }) || await Department.findOne({ code: 'MAINT' });
      const plumbDept = await Department.findOne({ code: 'PLUMB' }) || await Department.findOne({ code: 'MAINT' });
      const elecDept = await Department.findOne({ code: 'ELEC' }) || await Department.findOne({ code: 'MAINT' });

      const sampleProblems = [
        {
          title: 'Block C Wi-Fi Degradation on 3rd Floor',
          description: 'No WiFi in Block C 3rd floor lab rooms, signal drops completely during class sessions.',
          category: 'Internet & Network',
          severity: 'High',
          priority: 'High',
          location: { block: 'Block C', floor: '3', room: 'Lab 4', description: 'Block C 3rd Floor' },
          reportedBy: studentUser._id,
          assignedDepartment: itDept?._id,
          status: 'In Progress',
          aiAnalysis: {
            category: 'Internet & Network',
            severity: 'High',
            priority: 'High',
            recommendedDepartment: 'IT Support',
            summary: 'Wi-Fi service is unavailable in Block C 3rd floor labs.',
            extractedKeywords: ['wifi', 'block c', '3rd floor', 'signal drop'],
            confidence: 0.96
          }
        },
        {
          title: 'Hostel B Water Supply Breakdown',
          description: 'No water supply in Hostel B 3rd floor restrooms, taps running dry since morning.',
          category: 'Plumbing',
          severity: 'High',
          priority: 'High',
          location: { block: 'Hostel B', floor: '3', room: 'Restroom 302', description: 'Hostel B' },
          reportedBy: studentUser._id,
          assignedDepartment: plumbDept?._id,
          status: 'In Progress',
          aiAnalysis: {
            category: 'Plumbing',
            severity: 'High',
            priority: 'High',
            recommendedDepartment: 'Plumbing',
            summary: 'Water shortage in 3rd floor restrooms of Hostel B.',
            extractedKeywords: ['water', 'hostel b', 'restroom', 'taps'],
            confidence: 0.92
          }
        },
        {
          title: 'Main Block Corridor Light Flickering & Panel Sparking',
          description: 'Main Block corridor lights flickering violently and sparking sound near main panel room 104.',
          category: 'Electrical',
          severity: 'High',
          priority: 'Urgent',
          location: { block: 'Main Block', floor: '1', room: 'Room 104', description: 'Main Block 1st Floor' },
          reportedBy: studentUser._id,
          assignedDepartment: elecDept?._id,
          status: 'Submitted',
          aiAnalysis: {
            category: 'Electrical',
            severity: 'High',
            priority: 'Urgent',
            recommendedDepartment: 'Electrical',
            summary: 'Main Block corridor electrical breaker sparking near panel 104.',
            extractedKeywords: ['electrical', 'sparking', 'main block', 'panel'],
            confidence: 0.95
          }
        }
      ];

      for (const sp of sampleProblems) {
        const doc = await Problem.create(sp);
        const up = await ProblemUpdate.create({
          problem: doc._id,
          updatedBy: studentUser._id,
          action: 'CREATED',
          oldStatus: '',
          newStatus: doc.status,
          comment: 'Initial problem registered in MongoDB campus registry.'
        });
        doc.updates.push(up._id);
        await doc.save();
        console.log(`  ✓ Sample problem created in MongoDB: ${doc.title}`);
      }
    }

    console.log('✨ Seed process completed successfully.\n');
  } catch (error) {
    console.error('❌ Seed error:', error.message);
  }
}

// If run directly from CLI
if (process.argv[1]?.includes('seedDepartments')) {
  seedInitialData().then(() => process.exit(0));
}

export default seedInitialData;
