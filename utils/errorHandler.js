const logger = require('../utils/logger');

function handleError(res, err, status = 500) {
  logger.error('Unhandled error: %s', err.stack || err.message);
  return res.status(status).send({ error: err.message || 'Internal Server Error' });
}

module.exports = { handleError };
