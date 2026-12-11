import { Router } from 'express';
import authRoutes from './authRoutes.js';
import categoryRoutes from './categoryRoutes.js';
import productRoutes from './productRoutes.js';
import blogRoutes from './blogRoutes.js';
import orderRoutes from './orderRoutes.js';
import userRoutes from './userRoutes.js';
import subAdminRoutes from './subAdminRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import { loginAdmin, getAdminProfile, logoutAdmin } from '../controllers/authController.js';
import { getAdminPayments } from '../controllers/orderController.js';
import { verifyAdminToken, checkPermission } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Health check
router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Gearnix API Server is running!',
    timestamp: new Date().toISOString()
  });
});

// Storefront routes
router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/blogs', blogRoutes);
router.use('/orders', orderRoutes);

// Admin routes
router.post('/admin/auth/login', authRateLimiter, loginAdmin);
router.get('/admin/auth/me', verifyAdminToken, getAdminProfile);
router.post('/admin/auth/logout', logoutAdmin);
router.use('/admin/categories', categoryRoutes);
router.use('/admin/products', productRoutes);
router.use('/admin/blogs', blogRoutes);
router.get('/admin/payments', verifyAdminToken, checkPermission('orders', 'view'), getAdminPayments);
router.use('/admin/orders', orderRoutes);
router.use('/admin/users', userRoutes);
router.use('/admin/sub-admins', subAdminRoutes);
router.use('/admin/dashboard', dashboardRoutes);

export default router;
