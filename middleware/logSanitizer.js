const { sanitizeObject } = require('../utils/sanitizer');
const logger = require('../utils/logger');

// Middleware to sanitize incoming request bodies and headers for logs
function logSanitizer(req, res, next) {
  try {
    const safeBody = req.body ? sanitizeObject(req.body) : undefined;
    const safeHeaders = req.headers ? sanitizeObject(req.headers) : undefined;
    // attach for downstream handlers to use when logging
    req.safeLog = { body: safeBody, headers: safeHeaders, url: req.originalUrl, method: req.method };
    logger.info('Incoming request: %j', req.safeLog);
  } catch (err) {
    logger.error('Error sanitizing request for logs: %s', err.message);
  }
  next();
}

module.exports = logSanitizer;
