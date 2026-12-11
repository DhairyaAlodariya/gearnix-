/**
 * 404 Route Not Found Middleware
 */
export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint '${req.method} ${req.originalUrl}' not found.`
  });
};

/**
 * Global Exception Handler Middleware
 */
export const globalErrorHandler = (err, req, res, _next) => {
  console.error(`[Global Error] ${req.method} ${req.originalUrl}:`, err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
};
