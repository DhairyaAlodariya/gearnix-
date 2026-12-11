import jwt from 'jsonwebtoken';
import { requireEnv } from '../config/env.js';

const JWT_SECRET = requireEnv('JWT_SECRET');

function getToken(req, cookieName) {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) return authHeader.split(' ')[1];

  const cookies = req.headers.cookie || '';
  const prefix = `${cookieName}=`;
  const value = cookies.split(';').map(cookie => cookie.trim()).find(cookie => cookie.startsWith(prefix));
  return value ? decodeURIComponent(value.slice(prefix.length)) : null;
}

/**
 * Verify Admin JWT Token Middleware
 */
export const verifyAdminToken = (req, res, next) => {
  const token = getToken(req, 'gearnix_admin_token');
  if (!token) {
    return res.status(401).json({ success: false, message: 'Admin access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.type !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied. Admin privileges required.' });
    }
    req.admin = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

/**
 * Verify Storefront User JWT Token Middleware
 */
export const verifyUserToken = (req, res, next) => {
  const token = getToken(req, 'gearnix_user_token');
  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required. Please log in.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.type !== 'user') {
      return res.status(403).json({ success: false, message: 'Invalid user token.' });
    }
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
  }
};

/**
 * RBAC Permission Check Middleware
 * Verifies if current admin user has required rights (view, create, edit, delete) on a module
 */
export const checkPermission = (moduleName, action = 'view') => {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({ success: false, message: 'Unauthorized.' });
    }

    // Super Admin has unrestricted access to everything
    if (req.admin.role === 'Super Admin') {
      return next();
    }

    // Check Sub-Admin module permission
    const permissions = req.admin.permissions || {};
    const modulePerms = permissions[moduleName];

    if (!modulePerms || !modulePerms[action]) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: You do not have permission to ${action} ${moduleName}.`
      });
    }

    next();
  };
};

export { JWT_SECRET };
