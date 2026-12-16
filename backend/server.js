require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');
const { ensureAdminAndSettings } = require('./src/utils/bootstrap');

const PORT = process.env.PORT || 5000;

async function startServer() {
  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      await ensureAdminAndSettings();
      console.log('MongoDB Atlas connected & default settings ready.');
    } catch (err) {
      console.error('Initial MongoDB connection warning:', err.message);
    }
  } else {
    console.warn('Warning: MONGODB_URI is not set in .env yet.');
  }

  app.listen(PORT, () => {
    console.log(`SPARK AIR backend listening on http://localhost:${PORT}`);
  });
}

startServer();
