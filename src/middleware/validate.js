/**
 * Validation Middleware
 * Uses Zod schemas to validate request body.
 * If validation fails, returns 400 with standard error format.
 */

const { error } = require('../utils/response');

/**
 * Validates request body against a Zod schema
 * @param {import('zod').ZodSchema} schema - Zod schema to validate against
 */
const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (result.success) {
      req.body = result.data; // Use the parsed/coerced data
      next();
    } else {
      return error(res, 'Invalid request schema', 400);
    }
  };
};

module.exports = { validate };
