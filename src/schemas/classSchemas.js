/**
 * Class Schemas - Zod validation for class-related routes
 */

const { z } = require('zod');

const createClassSchema = z.object({
  className: z.string().min(1, 'Class name is required'),
});

const addStudentSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
});

module.exports = { createClassSchema, addStudentSchema };
