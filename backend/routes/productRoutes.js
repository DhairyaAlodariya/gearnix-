import { Router } from 'express';
import {
  getProducts,
  getProductById,
  addProduct,
  updateProduct,
  deleteProduct,
  getProductReviews,
  addProductReview
} from '../controllers/productController.js';
import { verifyAdminToken, verifyUserToken, checkPermission } from '../middleware/authMiddleware.js';
import { reviewRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Public: Get all or single product
router.get('/', getProducts);
router.get('/:id', getProductById);

// Customer: Product Reviews
router.get('/:id/reviews', getProductReviews);
router.post('/:id/reviews', verifyUserToken, reviewRateLimiter, addProductReview);

// Admin: CRUD (Protected with RBAC)
router.post('/', verifyAdminToken, checkPermission('products', 'create'), addProduct);
router.put('/:id', verifyAdminToken, checkPermission('products', 'edit'), updateProduct);
router.delete('/:id', verifyAdminToken, checkPermission('products', 'delete'), deleteProduct);

export default router;
