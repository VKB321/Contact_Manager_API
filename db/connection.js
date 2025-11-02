const mongoose = require('mongoose');
const logger = require('../utils/logger');
const config = require('../config');

const connectDB = async () => {
  const primary = config.mongoUri;
  const fallback = 'mongodb://127.0.0.1:27017/contactManager';

  // prefer a quick failure so the app can try fallbacks fast
  const options = { serverSelectionTimeoutMS: 5000 };

  const attempt = async (uri) => {
    return mongoose.connect(uri, options);
  };

  // If primary references 'localhost', prefer IPv4 form first to avoid IPv6 (::1) connection refusals on Windows
  const tries = [];
  if (primary && primary.includes('localhost')) {
    tries.push(primary.replace(/localhost/g, '127.0.0.1'));
  }
  // try the original primary next
  tries.push(primary);
  // finally try a simple fallback
  tries.push(fallback);

  let lastErr;
  for (const uri of tries) {
    if (!uri) continue;
    try {
      logger.info('Attempting MongoDB connection to %s', uri);
      await attempt(uri);
      logger.info('Database Connected to %s', uri);
      return;
    } catch (err) {
      lastErr = err;
      logger.error('Mongo connection error for %s: %s', uri, err.message);
    }
  }

  // if we reach here, all attempts failed
  throw lastErr || new Error('MongoDB connection failed for unknown reasons');
};

module.exports = connectDB;
