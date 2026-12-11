/**
 * In-memory sliding window rate limiter middleware
 * Provides brute-force protection without requiring external Redis dependencies
 */
const rateLimitMap = new Map();

/**
 * Creates a rate limiting middleware
 * @param {Object} options
 * @param {number} options.windowMs - Time window in milliseconds (default: 15 minutes)
 * @param {number} options.max - Max requests per IP in the window (default: 10)
 * @param {string} options.message - Error message when rate limit is exceeded
 */
export function createRateLimiter(options = {}) {
  const windowMs = options.windowMs || 15 * 60 * 1000; // 15 mins
  const max = options.max || 10;
  const message = options.message || 'Too many attempts. Please try again later.';

  return (req, res, next) => {
    // In test environment, allow bypassing with TEST_BYPASS_RATE_LIMIT header if needed
    if (process.env.NODE_ENV === 'test' && req.headers['x-test-bypass-rate-limit']) {
      return next();
    }

    const ip = req.ip || req.connection.remoteAddress || 'unknown-ip';
    const key = `${req.baseUrl || ''}${req.path}_${ip}`;
    const now = Date.now();

    const record = rateLimitMap.get(key) || [];
    // Filter timestamps within the current window
    const recent = record.filter(timestamp => now - timestamp < windowMs);

    if (recent.length >= max) {
      const oldestInWindow = recent[0];
      const retryAfterSeconds = Math.ceil((windowMs - (now - oldestInWindow)) / 1000);
      res.set('Retry-After', String(retryAfterSeconds));
      return res.status(429).json({
        success: false,
        message,
        retryAfter: retryAfterSeconds
      });
    }

    recent.push(now);
    rateLimitMap.set(key, recent);

    // Periodic cleanup of stale keys
    if (rateLimitMap.size > 2000) {
      for (const [k, timestamps] of rateLimitMap.entries()) {
        const valid = timestamps.filter(t => now - t < windowMs);
        if (valid.length === 0) {
          rateLimitMap.delete(k);
        } else {
          rateLimitMap.set(k, valid);
        }
      }
    }

    next();
  };
}

export const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many authentication attempts. Please wait 15 minutes before trying again.'
});

export const reviewRateLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: 'Too many review submissions. Please try again later.'
});
