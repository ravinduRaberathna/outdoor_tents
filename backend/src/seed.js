require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { ensureAdminAndSettings, seedSampleCatalog } = require('./utils/bootstrap');

async function runSeed() {
  try {
    await connectDB();
    await ensureAdminAndSettings();
    const result = await seedSampleCatalog();
    console.log(result.message);
  } catch (err) {
    console.error('Seed error:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
