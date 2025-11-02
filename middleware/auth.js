const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');
const config = require('../config');

module.exports = function (req, res, next) {
  const token = req.headers.authorization;
  if (!token) {
    logger.warn('Auth failed: no token provided for %s %s', req.method, req.originalUrl);
    return res.status(401).send('No token provided');
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    // Expect payload { email: '...' } or { id: '...' }
    req.user = decoded;
    next();
  } catch (err) {
    logger.warn('Auth failed: invalid token for %s %s - %s', req.method, req.originalUrl, err.message);
    return res.status(401).send('Invalid token');
  }
};
