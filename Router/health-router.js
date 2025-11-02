const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

router.get('/handshake', (req, res) => {
  const readyState = mongoose.connection.readyState; // 0 disconnected, 1 connected, 2 connecting, 3 disconnecting
  res.json({
    service: 'contact-manager-server',
    uptime: process.uptime(),
    env: process.env.NODE_ENV || 'development',
    dbState: readyState,
    timestamp: Date.now(),
  });
});

module.exports = router;
