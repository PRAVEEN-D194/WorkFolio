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
    const adminEmail = 'admin@citchennai.net';
    let adminUser = await User.findOne({ email: adminEmail });
    if (!adminUser) {
      adminUser = await User.create({
        name: 'Lead Institutional Admin',
        email: adminEmail,
        password: 'Admin@123',
        role: 'admin',
        department: 'Administration'
      });
      console.log(`  ✓ Default Admin created: ${adminEmail} (password: Admin@123)`);
    }

    // 3. Ensure initial seed staff user exists
    const staffEmail = 'murugesan.staff@citchennai.net';
    let staffUser = await User.findOne({ email: staffEmail });
    if (!staffUser) {
      staffUser = await User.create({
        name: 'Er. S. Murugesan',
        email: staffEmail,
        password: 'Staff@123',
        role: 'staff',
        department: 'Maintenance'
      });
      console.log(`  ✓ Default Staff created: ${staffEmail} (password: Staff@123)`);
    }

    // 4. Ensure initial seed student user exists
    const studentEmail = 'praveen.student@citchennai.net';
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
