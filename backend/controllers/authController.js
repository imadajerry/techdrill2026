const User = require('../models/userModel');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { getJwtSecret } = require('../config/jwt_token');
const { ok, fail } = require('../utils/responseHelper');

const pendingRegistrations = new Map();
const OTP_TTL_MS = 10 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createTokenPayload(user) {
  return {
    sub: String(user.id),
    email: user.email,
    name: user.name,
    role: user.role,
  };
}

function normalizeUserRecord(user) {
  return {
    id: String(user.id),
    name: user.username,
    email: user.email,
    role: user.role || 'customer',
  };
}

const { sendOtpEmail } = require('../utils/mailer');

function createOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

// 🔐 REGISTER
const registerUser = (req, res) => {
  const { name, username, email, password } = req.body;
  const resolvedName = (name || username || '').trim();
  const normalizedEmail = (email || '').trim().toLowerCase();

  if (!resolvedName || !normalizedEmail || !password || typeof password !== 'string') {
    return fail(res, 'Name, email, and password are required.');
  }
  if (!EMAIL_RE.test(normalizedEmail) || normalizedEmail.length > 255) {
    return fail(res, 'Please enter a valid email address.');
  }
  if (password.length < 8 || password.length > 72) {
    return fail(res, 'Password must be 8 to 72 characters long.');
  }
  if (!/\d/.test(password)) {
    return fail(res, 'Password must contain at least one number.');
  }
  if (resolvedName.length > 100) {
    return fail(res, 'Name is too long.');
  }

  User.getUserByEmail(normalizedEmail, async (err, results) => {
    if (err) {
      console.error(err);
      return fail(res, 'Database error.', 500);
    }

    if (results.length > 0) {
      return fail(res, 'An account with this email already exists.', 409);
    }

    const otp = createOtp();

    // Send the OTP via email
    const emailSent = await sendOtpEmail(normalizedEmail, otp);
    if (!emailSent) {
      return fail(res, 'Failed to send OTP email. Please try again later.', 500);
    }

    pendingRegistrations.set(normalizedEmail, {
      username: resolvedName,
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      otp: otp,
      expiresAt: Date.now() + OTP_TTL_MS,
      attempts: 0,
    });

    return ok(res, { email: normalizedEmail }, 'OTP sent to your email.', 201);
  });
};

// ✅ VERIFY OTP
const verifyOtp = (req, res) => {
  const normalizedEmail = (req.body.email || '').trim().toLowerCase();
  const otp = String(req.body.otp || '').trim();
  const pendingRegistration = pendingRegistrations.get(normalizedEmail);

  if (!normalizedEmail || !otp) {
    return fail(res, 'Email and OTP are required.');
  }

  if (!pendingRegistration) {
    return fail(res, 'Registration session not found. Start again.', 404);
  }

  if (pendingRegistration.expiresAt && pendingRegistration.expiresAt < Date.now()) {
    pendingRegistrations.delete(normalizedEmail);
    return fail(res, 'OTP expired. Start again.', 410);
  }

  pendingRegistration.attempts = (pendingRegistration.attempts || 0) + 1;
  if (pendingRegistration.attempts > MAX_OTP_ATTEMPTS) {
    pendingRegistrations.delete(normalizedEmail);
    return fail(res, 'Too many incorrect attempts. Start again.', 429);
  }

  const a = Buffer.from(pendingRegistration.otp);
  const b = Buffer.from(otp);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return fail(res, 'Invalid OTP.');
  }

  User.createUser(
    {
      username: pendingRegistration.username,
      email: pendingRegistration.email,
      password: pendingRegistration.password,
    },
    (err) => {
      if (err) {
        console.error(err);
        if (err.code === 'ER_DUP_ENTRY') {
          pendingRegistrations.delete(normalizedEmail);
          return fail(res, 'An account with this email already exists.', 409);
        }
        return fail(res, 'Database error.', 500);
      }

      pendingRegistrations.delete(normalizedEmail);
      return ok(res, { email: normalizedEmail }, 'Account verified. You can log in now.', 201);
    },
  );
};

// 🔐 LOGIN
const loginUser = (req, res) => {
  const normalizedEmail = (req.body.email || '').trim().toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!normalizedEmail || !password) {
    return fail(res, 'Email and password are required.');
  }

  User.getUserByEmail(normalizedEmail, async (err, results) => {
    if (err) {
      return fail(res, 'Database error.', 500);
    }

    if (results.length === 0) {
      return fail(res, 'Invalid email or password.', 401);
    }

    const user = results[0];

    // Check if user is blocked
    if (user.status === 'blocked') {
      return fail(res, 'Your account has been blocked. Contact support.', 403);
    }

    if (user.status === 'pending') {
      return fail(res, 'Your account is pending approval.', 403);
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return fail(res, 'Invalid email or password.', 401);
    }

    const normalizedUser = normalizeUserRecord(user);
    const token = jwt.sign(
      createTokenPayload(normalizedUser),
      getJwtSecret(),
      { expiresIn: '1d' },
    );

    return ok(res, {
      token,
      role: normalizedUser.role,
      user: normalizedUser,
    }, 'Login successful.');
  });
};

// 🚪 LOGOUT
const logoutUser = (req, res) => {
  return ok(res, null, 'Logout successful.');
};

module.exports = {
  registerUser,
  loginUser,
  verifyOtp,
  logoutUser,
};
