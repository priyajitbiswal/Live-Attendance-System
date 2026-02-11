/**
 * Class Routes
 * Handles: create class, add student, get class details
 */

const express = require('express');
const mongoose = require('mongoose');
const Class = require('../models/Class');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const { authenticate } = require('../middleware/auth');
const { teacherOnly, studentOnly } = require('../middleware/roleCheck');
const { validate } = require('../middleware/validate');
const { success, error } = require('../utils/response');
const { createClassSchema, addStudentSchema } = require('../schemas/classSchemas');

const router = express.Router();

/**
 * POST /class
 * Create a new class (teacher only)
 */
router.post(
  '/',
  authenticate,
  teacherOnly,
  validate(createClassSchema),
  async (req, res) => {
    try {
      const { className } = req.body;

      const newClass = await Class.create({
        className,
        teacherId: req.user.userId,
        studentIds: [],
      });

      const classResponse = {
        _id: newClass._id.toString(),
        className: newClass.className,
        teacherId: newClass.teacherId.toString(),
        studentIds: [],
      };

      success(res, classResponse, 201);
    } catch (err) {
      console.error('Create class error:', err);
      error(res, err.message || 'Server error', 500);
    }
  }
);

/**
 * POST /class/:id/add-student
 * Add a student to a class (teacher only, must own the class)
 */
router.post(
  '/:id/add-student',
  authenticate,
  teacherOnly,
  validate(addStudentSchema),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { studentId } = req.body;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return error(res, 'Class not found', 404);
      }
      if (!mongoose.Types.ObjectId.isValid(studentId)) {
        return error(res, 'Student not found', 404);
      }

      const classDoc = await Class.findById(id);
      if (!classDoc) {
        return error(res, 'Class not found', 404);
      }

      // Must be the class teacher
      if (classDoc.teacherId.toString() !== req.user.userId) {
        return error(res, 'Forbidden, not class teacher', 403);
      }

      const student = await User.findById(studentId);
      if (!student || student.role !== 'student') {
        return error(res, 'Student not found', 404);
      }

      // Avoid duplicate
      if (classDoc.studentIds.some((sid) => sid.toString() === studentId)) {
        return success(res, {
          _id: classDoc._id.toString(),
          className: classDoc.className,
          teacherId: classDoc.teacherId.toString(),
          studentIds: classDoc.studentIds.map((s) => s.toString()),
        });
      }

      classDoc.studentIds.push(studentId);
      await classDoc.save();

      success(res, {
        _id: classDoc._id.toString(),
        className: classDoc.className,
        teacherId: classDoc.teacherId.toString(),
        studentIds: classDoc.studentIds.map((s) => s.toString()),
      });
    } catch (err) {
      console.error('Add student error:', err);
      error(res, err.message || 'Server error', 500);
    }
  }
);

/**
 * GET /class/:id
 * Get class details with populated students (teacher who owns OR student enrolled)
 */
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return error(res, 'Class not found', 404);
    }

    const classDoc = await Class.findById(id).populate('studentIds', 'name email');

    if (!classDoc) {
      return error(res, 'Class not found', 404);
    }

    const isTeacher = classDoc.teacherId.toString() === req.user.userId;
    const isStudent = classDoc.studentIds.some(
      (s) => s._id.toString() === req.user.userId
    );

    if (!isTeacher && !isStudent) {
      return error(res, 'Forbidden, not class teacher', 403);
    }

    const students = classDoc.studentIds.map((s) => ({
      _id: s._id.toString(),
      name: s.name,
      email: s.email,
    }));

    success(res, {
      _id: classDoc._id.toString(),
      className: classDoc.className,
      teacherId: classDoc.teacherId.toString(),
      students,
    });
  } catch (err) {
    console.error('Get class error:', err);
    error(res, err.message || 'Server error', 500);
  }
});

/**
 * GET /class/:id/my-attendance
 * Get student's attendance for a class (student only, must be enrolled)
 * Returns persisted status from DB, or null if not yet persisted
 */
router.get('/:id/my-attendance', authenticate, studentOnly, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return error(res, 'Class not found', 404);
    }

    const classDoc = await Class.findById(id);
    if (!classDoc) {
      return error(res, 'Class not found', 404);
    }

    const isEnrolled = classDoc.studentIds.some(
      (s) => s.toString() === req.user.userId
    );
    if (!isEnrolled) {
      return error(res, 'Forbidden, not enrolled in this class', 403);
    }

    const attendance = await Attendance.findOne({
      classId: id,
      studentId: req.user.userId,
    });

    const status = attendance ? attendance.status : null;

    success(res, { classId: id, status });
  } catch (err) {
    console.error('My attendance error:', err);
    error(res, err.message || 'Server error', 500);
  }
});

module.exports = router;
