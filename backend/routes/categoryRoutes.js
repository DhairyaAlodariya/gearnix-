import { Router } from 'express';
import {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory
} from '../controllers/categoryController.js';
import { verifyAdminToken, checkPermission } from '../middleware/authMiddleware.js';

const router = Router();

// Public: Get all categories
router.get('/', getCategories);

// Admin: CRUD (Protected with RBAC)
router.post('/', verifyAdminToken, checkPermission('categories', 'create'), addCategory);
router.put('/:id', verifyAdminToken, checkPermission('categories', 'edit'), updateCategory);
router.delete('/:id', verifyAdminToken, checkPermission('categories', 'delete'), deleteCategory);

export default router;
