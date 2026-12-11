import { Router } from 'express';
import { getDashboardStats } from '../controllers/dashboardController.js';
import { verifyAdminToken, checkPermission } from '../middleware/authMiddleware.js';

const router = Router();

// Admin: Real-time dashboard KPI analytics
router.get('/stats', verifyAdminToken, checkPermission('dashboard', 'view'), getDashboardStats);
router.get('/', verifyAdminToken, checkPermission('dashboard', 'view'), getDashboardStats);

export default router;
