require('dotenv').config();
const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

const DOCTORS = [
  {
    name: 'Dr. Meera Shah',
    specialization: 'General Physician',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Desai',
    specialization: 'Cardiologist',
    consultationFee: 1200,
    isAvailable: true,
  },
  {
    name: 'Dr. Kavita Joshi',
    specialization: 'Dermatologist',
    consultationFee: 700,
    isAvailable: false,
  },
  {
    name: 'Dr. Arjun Mehta',
    specialization: 'Orthopedic',
    consultationFee: 900,
    isAvailable: true,
  },
];

async function seedDoctors() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/medislot';
  await mongoose.connect(uri);
  console.log('Connected to MongoDB for seeding.');

  for (const doc of DOCTORS) {
    await Doctor.findOneAndUpdate(
      { name: doc.name },
      { $set: doc },
      { upsert: true, new: true, runValidators: true }
    );
  }

  const allDoctors = await Doctor.find().sort({ name: 1 });
  console.log(`Seeded ${allDoctors.length} doctors:`);
  allDoctors.forEach((d) => {
    console.log(
      `- ${d.name} (${d.specialization}) | Fee: ₹${d.consultationFee} | Available: ${d.isAvailable}`
    );
  });

  await mongoose.disconnect();
}

seedDoctors().catch((err) => {
  console.error('Seed error:', err.message);
  process.exit(1);
});
