const express = require('express');
const authRoutes = express.Router();
const {
  registerUser,
  loginUser,
  logoutUser,
  verifyOtp,
} = require('../controllers/authController');

const rateLimit = require('../middleware/rateLimit');
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: 'Too many attempts. Try again in a few minutes.' });
const registerLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: 'Too many attempts. Try again in a few minutes.' });

authRoutes.post('/register', registerLimiter, registerUser);
authRoutes.post('/login', loginLimiter, loginUser);
authRoutes.post('/verify-otp', registerLimiter, verifyOtp);
authRoutes.post('/logout', logoutUser);

module.exports = authRoutes;
