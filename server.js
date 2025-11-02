const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Model = require('./Models/signupschema');
const authRoute = require('./Router/auth-router');
const contactRoute = require('./Router/user-router');
const auth = require('./middleware/auth');
const connectDB = require('./db/connection');
const logger = require('./utils/logger');
const config = require('./config');

const port = config.port;

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Sanitize request bodies/headers before logging
const logSanitizer = require('./middleware/logSanitizer');
app.use(logSanitizer);

// Public auth routes
app.use('/auth', authRoute);

// Health / handshake route
const healthRouter = require('./Router/health-router');
app.use('/', healthRouter);

// Schema routes (expose expected fields for client import/export)
const schemaRouter = require('./Router/schema-router');
app.use('/schema', schemaRouter);

// Protected user/contact routes
app.use('/user', auth, contactRoute);

// Ensure logs directory exists
const fs = require('fs');
const path = require('path');
const logsDir = config.logsDir;
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

// Start server after DB connection
connectDB()
    .then(() => {
        app.listen(port, () => {
            logger.info(`App Listening at ${port}`);
        });
    })
    .catch((err) => {
        logger.error('Failed to start server due to DB error: %s', err.message);
        process.exit(1);
    });

// Global error handlers
process.on('uncaughtException', (err) => {
    logger.error('Uncaught Exception: %s', err.stack || err.message);
    process.exit(1);
});

process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Rejection: %s', reason && reason.stack ? reason.stack : reason);
});