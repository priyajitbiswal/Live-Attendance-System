/**
 * Role Check Middleware
 * Ensures only teachers or only students can access certain routes.
 * Use AFTER authenticate middleware (so req.user exists).
 */

const { error } = require('../utils/response');

/**
 * Only teachers can access
 */
const teacherOnly = (req, res, next) => {
  if (req.user?.role !== 'teacher') {
    return error(res, 'Forbidden, teacher access required', 403);
  }
  next();
};

/**
 * Only students can access
 */
const studentOnly = (req, res, next) => {
  if (req.user?.role !== 'student') {
    return error(res, 'Forbidden, student access required', 403);
  }
  next();
};

module.exports = { teacherOnly, studentOnly };
