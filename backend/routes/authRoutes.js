import { Router } from 'express';
import {
  registerUser,
  loginUser,
  getUserProfile,
  loginAdmin,
  forgotPassword,
  resetPassword,
  logoutUser
} from '../controllers/authController.js';
import { verifyUserToken } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Storefront customer auth (rate limited against brute force)
router.post('/register', authRateLimiter, registerUser);
router.post('/login', authRateLimiter, loginUser);
router.get('/me', verifyUserToken, getUserProfile);
router.post('/logout', logoutUser);
router.post('/forgot-password', authRateLimiter, forgotPassword);
router.post('/reset-password', authRateLimiter, resetPassword);

// Admin auth
router.post('/admin/login', authRateLimiter, loginAdmin);

export default router;
