/**
 * MongoDB connection utility using Mongoose.
 */

const mongoose = require('mongoose');

/**
 * Connect to MongoDB with retry logic.
 * @param {string} uri - MongoDB connection URI
 * @param {number} maxRetries - Maximum connection attempts
 * @returns {Promise<void>}
 */
async function connectDB(uri, maxRetries = 3) {
  // Set DNS resolution options for Atlas SRV records
  const dns = require('dns');
  try {
    dns.setServers(['8.8.8.8', '8.8.4.4']);
    console.log('✅ Custom DNS servers set to Google DNS (8.8.8.8, 8.8.4.4) for MongoDB resolution');
  } catch (dnsErr) {
    console.warn('⚠️ Failed to set custom DNS servers:', dnsErr.message);
  }
  dns.setDefaultResultOrder('ipv4first');

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
      });
      console.log('✅ MongoDB connected successfully');
      break;
    } catch (error) {
      console.error(`❌ MongoDB connection attempt ${attempt}/${maxRetries} failed:`, error.message);
      if (attempt === maxRetries) {
        console.error('❌ All connection attempts failed. Server will start but DB operations will fail.');
        console.error('   Check your MONGODB_URI in .env and ensure network connectivity.');
        // Don't exit — let the server start so it can respond to health checks
        return;
      }
      // Wait before retrying
      const waitMs = attempt * 3000;
      console.log(`   Retrying in ${waitMs / 1000}s...`);
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
  }

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.log('MongoDB disconnected');
  });
}

module.exports = { connectDB };
