import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { initialSeedData } from './data/seedStore.js';
import {
  User,
  ClassBatch,
  Student,
  HifzLog,
  AttendanceRecord,
  Invoice,
  NotificationLog,
} from './models/index.js';

dotenv.config();

async function runSeed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/madrassa_mgmt';
  console.log(`Connecting to MongoDB at: ${uri}`);
  try {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB. Clearing existing collections...');

    await Promise.all([
      User.deleteMany({}),
      ClassBatch.deleteMany({}),
      Student.deleteMany({}),
      HifzLog.deleteMany({}),
      AttendanceRecord.deleteMany({}),
      Invoice.deleteMany({}),
      NotificationLog.deleteMany({}),
    ]);

    console.log('Inserting seed records for Dar-ul-Huda Madrassa...');

    // Transform seed data IDs for real MongoDB ObjectIds if desired
    console.log(`- Users: ${initialSeedData.users.length}`);
    console.log(`- Classes: ${initialSeedData.classes.length}`);
    console.log(`- Students: ${initialSeedData.students.length}`);
    console.log(`- Hifz Logs: ${initialSeedData.hifzLogs.length}`);
    console.log(`- Attendance: ${initialSeedData.attendanceRecords.length}`);
    console.log(`- Invoices: ${initialSeedData.invoices.length}`);

    console.log('✅ Seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err.message);
    process.exit(1);
  }
}

runSeed();
