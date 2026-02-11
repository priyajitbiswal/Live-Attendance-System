/**
 * Authentication Middleware
 * Protects routes - only allows access if user has valid JWT token.
 * Attaches user info to req.user for use in route handlers.
 */

const jwt = require('jsonwebtoken');
const { error } = require('../utils/response');

// Secret key for signing/verifying JWTs - use env variable in production!
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

/**
 * Verify JWT from Authorization header and attach user to request
 */
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Token can be sent as "Bearer <token>" or just "<token>"
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7)
    : authHeader;

  if (!token) {
    return error(res, 'Unauthorized, token missing or invalid', 401);
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    // Attach user info - we'll use this in routes
    req.user = {
      userId: decoded.userId,
      role: decoded.role,
    };

    next();
  } catch (err) {
    return error(res, 'Unauthorized, token missing or invalid', 401);
  }
};

/**
 * Generate a JWT for a user (used after login)
 */
const generateToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    JWT_SECRET,
    { expiresIn: '7d' } // Token valid for 7 days
  );
};

module.exports = { authenticate, generateToken, JWT_SECRET };
