const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../Models/signupschema');
const logger = require('../utils/logger');
const config = require('../config');
const { handleError } = require('../utils/errorHandler');

exports.signup = async (req, res) => {
  try {
    const { email, password, cpassword } = req.body;
    if (!email || !password || !cpassword) return res.status(400).send('Please Fill the Field');
    const exist = await User.findOne({ email });
    if (exist) return res.status(400).send('User Already Exist');
    if (password !== cpassword) return res.status(400).send('Password Mismatch');
    const hashpassword = await bcrypt.hash(password, 10);
    await User.create({ email, password: hashpassword });
    res.status(200).send('User Successfully Created');
  } catch (err) {
    logger.error('signup error: %s', err.stack || err.message);
    res.status(500).send(err.message);
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).send('Please Fill Your Login Details');
    const exist = await User.findOne({ email });
    if (!exist) return res.status(400).send('User Does Not Exist');
    const check = await bcrypt.compare(password, exist.password);
    if (!check) return res.status(400).send('Invalid User Credentials');
    const token = jwt.sign({ email: exist.email }, config.jwtSecret);
    res.status(200).send(token);
  } catch (err) {
    logger.error('login error: %s', err.stack || err.message);
    return handleError(res, err);
  }
};
