import { Router } from 'express';
import {
  createOrder,
  getAdminOrders,
  getAdminOrderById,
  updateOrderStatus,
  getUserOrders,
  createRazorpayOrder,
  verifyRazorpayPayment,
  getAdminPayments,
  getCustomerOrderById
} from '../controllers/orderController.js';
import { verifyAdminToken, verifyUserToken, checkPermission } from '../middleware/authMiddleware.js';

const router = Router();

// Storefront: Razorpay Payment Initiation & Verification
router.post('/razorpay-create', verifyUserToken, createRazorpayOrder);
router.post('/verify-payment', verifyUserToken, verifyRazorpayPayment);

// Storefront: Customer Orders
router.get('/my-orders', verifyUserToken, getUserOrders);
router.get('/customer/:id', verifyUserToken, getCustomerOrderById);

// Storefront: Create order after Razorpay payment
router.post('/create', verifyUserToken, createOrder);
router.post('/', verifyUserToken, createOrder);

// Admin: Payments list
router.get('/payments', verifyAdminToken, checkPermission('orders', 'view'), getAdminPayments);

// Admin: Orders management (Protected with RBAC)
router.get('/', verifyAdminToken, checkPermission('orders', 'view'), getAdminOrders);
router.get('/:id', verifyAdminToken, checkPermission('orders', 'view'), getAdminOrderById);
router.patch('/:id/status', verifyAdminToken, checkPermission('orders', 'edit'), updateOrderStatus);

export default router;
