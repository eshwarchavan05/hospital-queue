import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { Patient } from '../models/Patient';

const seed = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/hospital-queue';
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  await Patient.deleteMany({});
  console.log('✅ Cleared existing patients. Database is clean.');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
