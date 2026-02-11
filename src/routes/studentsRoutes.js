/**
 * Students Routes
 * GET /students - List all students (teacher only)
 */

const express = require('express');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');
const { teacherOnly } = require('../middleware/roleCheck');
const { success, error } = require('../utils/response');

const router = express.Router();

router.get('/', authenticate, teacherOnly, async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('name email');

    const data = students.map((s) => ({
      _id: s._id.toString(),
      name: s.name,
      email: s.email,
    }));

    success(res, data);
  } catch (err) {
    console.error('Get students error:', err);
    error(res, err.message || 'Server error', 500);
  }
});

module.exports = router;
