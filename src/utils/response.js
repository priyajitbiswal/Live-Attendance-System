/**
 * Response Helpers
 * Standard format for ALL API responses as per project spec.
 * Use these instead of manually building JSON every time.
 */

/**
 * Send a success response
 * @param {Object} res - Express response object
 * @param {Object} data - The data to send
 * @param {number} statusCode - HTTP status (default 200)
 */
const success = (res, data, statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    data,
  });
};

/**
 * Send an error response
 * @param {Object} res - Express response object
 * @param {string} error - Error message
 * @param {number} statusCode - HTTP status (default 400)
 */
const error = (res, errorMessage, statusCode = 400) => {
  res.status(statusCode).json({
    success: false,
    error: errorMessage,
  });
};

module.exports = { success, error };
