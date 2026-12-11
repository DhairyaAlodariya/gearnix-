/**
 * Utility functions for pricing, currency formatting, and slug generation.
 */

/**
 * Safely parses any price representation into a numeric float.
 * Handles numbers, strings with currency symbols ('$180.00', '₹2,500', etc.).
 *
 * @param {number|string} val - Value to parse
 * @returns {number} Float representation of price, or 0 if invalid
 */
export function parsePrice(val) {
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  if (typeof val === 'string') {
    const cleaned = val.replace(/[^0-9.-]+/g, '');
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
  }
  return 0;
}

/**
 * Formats a number as a currency string.
 *
 * @param {number|string} amount - Amount to format
 * @param {string} [symbol='₹'] - Currency symbol prefix
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount, symbol = '₹') {
  const num = parsePrice(amount);
  return `${symbol}${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Converts a string into a clean URL-friendly slug.
 *
 * @param {string} str - Raw string
 * @returns {string} Sanitized URL slug
 */
export function slugify(str) {
  if (!str) return '';
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
