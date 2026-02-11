/**
 * Auth Routes
 * Handles: signup, login, and get current user (me)
 */

const express = require('express');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const { authenticate, generateToken } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { success, error } = require('../utils/response');
const { signupSchema, loginSchema } = require('../schemas/authSchemas');

const router = express.Router();

/**
 * POST /auth/signup
 * Create a new user (teacher or student)
 */
router.post('/signup', validate(signupSchema), async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return error(res, 'Email already exists', 400);
    }

    // Hash password - never store plain text!
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    // Return user without password
    const userResponse = {
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    success(res, userResponse, 201);
  } catch (err) {
    console.error('Signup error:', err);
    error(res, err.message || 'Server error', 500);
  }
});

/**
 * POST /auth/login
 * Authenticate user and return JWT token
 */
router.post('/login', validate(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user - we need password for comparison, so use select('+password')
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return error(res, 'Invalid email or password', 400);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return error(res, 'Invalid email or password', 400);
    }

    const token = generateToken(user._id.toString(), user.role);

    success(res, { token });
  } catch (err) {
    console.error('Login error:', err);
    error(res, err.message || 'Server error', 500);
  }
});

/**
 * GET /auth/me
 * Get current logged-in user (requires valid JWT)
 */
router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return error(res, 'User not found', 404);
    }

    const userResponse = {
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    success(res, userResponse);
  } catch (err) {
    console.error('Me error:', err);
    error(res, err.message || 'Server error', 500);
  }
});

module.exports = router;
