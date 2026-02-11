/**
 * Attendance Routes
 * POST /attendance/start - Start a new attendance session (teacher only)
 */

const express = require('express');
const mongoose = require('mongoose');
const Class = require('../models/Class');
const { authenticate } = require('../middleware/auth');
const { teacherOnly } = require('../middleware/roleCheck');
const { validate } = require('../middleware/validate');
const { success, error } = require('../utils/response');
const { startAttendanceSchema } = require('../schemas/attendanceSchemas');
const { setActiveSession } = require('../state/activeSession');

const router = express.Router();

/**
 * POST /attendance/start
 * Start attendance for a class. Only one session can be active at a time.
 * Teacher must own the class.
 */
router.post(
  '/start',
  authenticate,
  teacherOnly,
  validate(startAttendanceSchema),
  async (req, res) => {
    try {
      const { classId } = req.body;

      if (!mongoose.Types.ObjectId.isValid(classId)) {
        return error(res, 'Class not found', 404);
      }

      const classDoc = await Class.findById(classId);
      if (!classDoc) {
        return error(res, 'Class not found', 404);
      }

      if (classDoc.teacherId.toString() !== req.user.userId) {
        return error(res, 'Forbidden, not class teacher', 403);
      }

      const startedAt = new Date().toISOString();

      setActiveSession({
        classId,
        startedAt,
        attendance: {},
      });

      success(res, { classId, startedAt });
    } catch (err) {
      console.error('Start attendance error:', err);
      error(res, err.message || 'Server error', 500);
    }
  }
);

module.exports = router;
