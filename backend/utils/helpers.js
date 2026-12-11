// Common backend utility helpers

/**
 * Generate a unique ID with a given prefix
 * Example: generateId('ord') => 'ord-1748234567890'
 * @param {string} prefix
 * @returns {string}
 */
export const generateId = (prefix = 'id') => {
  return `${prefix}-${Date.now()}`;
};

/**
 * Generate a random Order Number
 * Example: generateOrderNumber() => 'ORD-7342'
 * @returns {string}
 */
export const generateOrderNumber = () => {
  return `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
};

/**
 * Convert a string to a URL-safe slug
 * Example: toSlug('Gaming Mouse Pro') => 'gaming-mouse-pro'
 * @param {string} text
 * @returns {string}
 */
export const toSlug = (text = '') => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};

/**
 * Format a price to 2 decimal places
 * @param {number|string} price
 * @returns {number}
 */
export const formatPrice = (price) => {
  return parseFloat(parseFloat(price).toFixed(2));
};

/**
 * Send a standard success response
 * @param {object} res - Express response object
 * @param {any} data
 * @param {string} message
 * @param {number} statusCode
 */
export const sendSuccess = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Send a standard error response
 * @param {object} res - Express response object
 * @param {string} message
 * @param {number} statusCode
 */
export const sendError = (res, message = 'Something went wrong', statusCode = 500) => {
  return res.status(statusCode).json({
    success: false,
    message,
  });
};
