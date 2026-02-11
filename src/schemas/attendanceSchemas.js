/**
 * Attendance Schemas - Zod validation for attendance routes
 */

const { z } = require('zod');

const startAttendanceSchema = z.object({
  classId: z.string().min(1, 'Class ID is required'),
});

module.exports = { startAttendanceSchema };
