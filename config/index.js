require('dotenv').config();
const path = require('path');

const config = {
  env: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 3003,
  // prefer explicit IPv4 localhost to avoid IPv6 (::1) connection issues on some Windows setups
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/contactManager',
  jwtSecret: process.env.SECRET_KEY || 'dev_secret',
  logsDir: path.join(__dirname, '..', 'logs'),
};

module.exports = config;
