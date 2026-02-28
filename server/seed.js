/**
 * Seed Script – Creates demo users for all 4 roles
 * Run: node seed.js from the server directory
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const connectDB = require('./config/database');

const demoUsers = [
    { name: 'Admin User', email: 'admin@clinicai.com', password: 'Admin@1234', role: 'admin', subscriptionPlan: 'pro' },
    { name: 'Dr. Ali Hassan', email: 'doctor@clinicai.com', password: 'Doctor@1234', role: 'doctor', subscriptionPlan: 'pro' },
    { name: 'Sara Receptionist', email: 'recep@clinicai.com', password: 'Recep@1234', role: 'receptionist', subscriptionPlan: 'free' },
    { name: 'Ahmed Patient', email: 'patient@clinicai.com', password: 'Patient@1234', role: 'patient', subscriptionPlan: 'free' },
];

const seed = async () => {
    try {
        await connectDB();
        console.log('✅ Connected to DB');

        for (const userData of demoUsers) {
            const exists = await User.findOne({ email: userData.email });
            if (exists) {
                console.log(`⏭ Skipping ${userData.email} – already exists`);
            } else {
                await User.create(userData);
                console.log(`✅ Created: ${userData.role} – ${userData.email}`);
            }
        }

        console.log('\n🎉 Seed Completed!');
        console.log('--------------------');
        console.log('Demo Credentials:');
        demoUsers.forEach(u => console.log(`  [${u.role.toUpperCase()}] ${u.email} / ${u.password}`));
        process.exit(0);
    } catch (err) {
        console.error('❌ Seed failed:', err.message);
        process.exit(1);
    }
};

seed();
