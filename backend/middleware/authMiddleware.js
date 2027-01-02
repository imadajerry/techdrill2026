const jwt = require('jsonwebtoken');
const { fail } = require('../utils/responseHelper');
const { getJwtSecret } = require('../config/jwt_token');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return fail(res, 'No token provided.', 401);
  }

  // Strip "Bearer " prefix
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7)
    : authHeader;

  try {
    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
    req.user = decoded;
    next();
  } catch (err) {
    return fail(res, 'Invalid or expired token.', 401);
  }
};

module.exports = verifyToken;