import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool, { executeSP } from '../config/db.js';
import { JWT_SECRET } from '../middleware/authMiddleware.js';
import { requireEnv } from '../config/env.js';
import { validateLogin, validateRegister } from '../validators/authValidator.js';

const authCookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/'
};

const setAuthCookie = (res, name, token, maxAge = authCookieOptions.maxAge) => {
  res.cookie(name, token, { ...authCookieOptions, maxAge });
};

const clearAuthCookie = (res, name) => res.clearCookie(name, {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/'
});

/**
 * POST /api/auth/register
 * Storefront Customer Registration
 */
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    const validation = validateRegister({ name, email, password });
    if (!validation.valid) return res.status(400).json({ success: false, message: validation.message });

    const hashedPassword = await bcrypt.hash(password, 10);
    const rows = await executeSP('sp_RegisterUser', [name, email, hashedPassword, phone || null]);
    const user = rows[0];

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role, type: 'user' },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    setAuthCookie(res, 'gearnix_user_token', token);

    res.status(201).json({
      success: true,
      message: 'Registration successful! Welcome to Gearnix.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }
    console.error('[registerUser]', error.message);
    res.status(500).json({ success: false, message: 'Registration failed. Please try again.' });
  }
};

/**
 * POST /api/auth/login
 * Storefront Customer Login
 */
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const validation = validateLogin({ email, password });
    if (!validation.valid) return res.status(400).json({ success: false, message: validation.message });

    const rows = await executeSP('sp_LoginUser', [email]);
    if (!rows || rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const user = rows[0];

    if (user.status === 'Blocked' || user.status === 'Suspended') {
      return res.status(403).json({ success: false, message: 'Account is blocked or suspended. Contact support.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role, type: 'user' },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    setAuthCookie(res, 'gearnix_user_token', token);

    res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });
  } catch (error) {
    console.error('[loginUser]', error.message);
    res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
  }
};

/**
 * GET /api/auth/me
 * Get Logged-in User Profile
 */
export const getUserProfile = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, phone, role, status, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (!rows || rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.json({ success: true, user: rows[0] });
  } catch (error) {
    console.error('[getUserProfile]', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch user profile.' });
  }
};

/**
 * POST /api/admin/auth/login
 * Admin & Sub-Admin Login
 */
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const validation = validateLogin({ email, password });
    if (!validation.valid) return res.status(400).json({ success: false, message: validation.message });

    // 1. Check Super Admin Credentials
    const superAdminEmail = requireEnv('ADMIN_EMAIL');
    const superAdminPass = requireEnv('ADMIN_PASSWORD');

    if (email.toLowerCase() === superAdminEmail.toLowerCase()) {
      if (password === superAdminPass) {
        const adminPayload = {
          id: 'super-admin',
          name: 'Alexander Vance',
          email: superAdminEmail,
          role: 'Super Admin',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
        };

        const token = jwt.sign(
          { ...adminPayload, type: 'admin' },
          JWT_SECRET,
          { expiresIn: '12h' }
        );
        setAuthCookie(res, 'gearnix_admin_token', token, 12 * 60 * 60 * 1000);

        return res.json({
          success: true,
          message: 'Super Admin login successful.',
          admin: adminPayload
        });
      }
    }

    // 2. Check Sub-Admin in Database
    const [subAdmins] = await pool.query(
      'SELECT * FROM sub_admins WHERE email = ? AND status = ?',
      [email, 'Active']
    );

    if (subAdmins.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials or account inactive.' });
    }

    const subAdmin = subAdmins[0];

    const isMatch = await bcrypt.compare(password, subAdmin.password_hash);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
    }

    // Fetch granular permissions
    const permRows = await executeSP('sp_GetSubAdminPermissions', [subAdmin.id]);
    const permissions = {};
    for (const r of permRows) {
      permissions[r.module_name] = {
        view: Boolean(r.can_view),
        create: Boolean(r.can_create),
        edit: Boolean(r.can_edit),
        delete: Boolean(r.can_delete)
      };
    }

    // Update last login
    await pool.query('UPDATE sub_admins SET last_login = NOW() WHERE id = ?', [subAdmin.id]);

    const adminPayload = {
      id: subAdmin.id,
      name: subAdmin.name,
      email: subAdmin.email,
      role: subAdmin.role,
      permissions
    };

    const token = jwt.sign(
      { ...adminPayload, type: 'admin' },
      JWT_SECRET,
      { expiresIn: '12h' }
    );
    setAuthCookie(res, 'gearnix_admin_token', token, 12 * 60 * 60 * 1000);

    res.json({
      success: true,
      message: `Welcome, ${subAdmin.name}!`,
      admin: adminPayload
    });
  } catch (error) {
    console.error('[loginAdmin]', error.message);
    res.status(500).json({ success: false, message: 'Admin login failed.' });
  }
};

export const getAdminProfile = (req, res) => {
  const { id, name, email, role, avatar, permissions } = req.admin;
  res.json({ success: true, admin: { id, name, email, role, avatar, permissions } });
};

export const logoutUser = (_req, res) => {
  clearAuthCookie(res, 'gearnix_user_token');
  res.json({ success: true });
};

export const logoutAdmin = (_req, res) => {
  clearAuthCookie(res, 'gearnix_admin_token');
  res.json({ success: true });
};

/**
 * POST /api/auth/forgot-password
 * Request a password reset token
 */
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }

    const rows = await executeSP('sp_LoginUser', [email]);
    if (!rows || rows.length === 0) {
      // Do not disclose account existence, but inform user
      return res.json({
        success: true,
        message: 'If an account exists with that email, a password reset token has been issued.'
      });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await executeSP('sp_CreatePasswordReset', [email, tokenHash, expiresAt]);

    const isProd = process.env.NODE_ENV === 'production';
    res.json({
      success: true,
      message: 'Password reset token generated successfully.',
      // Secure delivery: Never expose reset tokens in production API responses
      ...(isProd ? {} : { resetToken: rawToken, testResetToken: rawToken }),
      expiresAt: expiresAt.toISOString()
    });
  } catch (error) {
    console.error('[forgotPassword]', error.message);
    res.status(500).json({ success: false, message: 'Failed to process forgot password request.' });
  }
};

/**
 * POST /api/auth/reset-password
 * Reset password using valid reset token
 */
export const resetPassword = async (req, res) => {
  try {
    const { token, new_password } = req.body;
    if (!token || !new_password) {
      return res.status(400).json({ success: false, message: 'Reset token and new password are required.' });
    }

    if (new_password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    const tokenHash = crypto.createHash('sha256').update(token.trim()).digest('hex');
    const hashedPassword = await bcrypt.hash(new_password, 10);
    const rows = await executeSP('sp_VerifyAndResetPassword', [tokenHash, hashedPassword]);

    if (!rows || rows.length === 0 || rows[0].success !== 1) {
      return res.status(400).json({ success: false, message: 'Invalid or expired password reset token.' });
    }

    res.json({
      success: true,
      message: 'Password has been reset successfully! You can now log in.'
    });
  } catch (error) {
    console.error('[resetPassword]', error.message);
    res.status(500).json({ success: false, message: 'Failed to reset password.' });
  }
};
