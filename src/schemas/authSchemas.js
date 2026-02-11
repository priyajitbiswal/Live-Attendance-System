/**
 * Auth Schemas - Zod validation for authentication routes
 * Zod checks that incoming data matches these rules before we process it.
 */

const { z } = require('zod');

const signupSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['teacher', 'student']),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

module.exports = { signupSchema, loginSchema };
