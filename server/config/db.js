const mongoose = require('mongoose');

const connectDB = async () => {
  const uris = [
    process.env.MONGODB_URI,
    'mongodb://127.0.0.1:27018/laundryloop',
    'mongodb://127.0.0.1:27017/laundryloop',
    'mongodb://localhost:27017/laundryloop'
  ].filter(Boolean);

  let connected = false;
  let lastError = null;

  for (const uri of uris) {
    try {
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`[MongoDB] Connected successfully to: ${conn.connection.host}:${conn.connection.port}/${conn.connection.name}`);
      connected = true;
      break;
    } catch (err) {
      lastError = err;
      console.warn(`[MongoDB] Failed connecting to ${uri}: ${err.message}. Trying next candidate...`);
    }
  }

  if (!connected) {
    console.error(`[MongoDB] All connection attempts failed:`, lastError);
    process.exit(1);
  }
};

module.exports = connectDB;
