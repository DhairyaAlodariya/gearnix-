import { Router } from 'express';
import {
  getAdminUsers,
  updateUserStatus,
  deleteUser
} from '../controllers/userController.js';
import { verifyAdminToken, checkPermission } from '../middleware/authMiddleware.js';

const router = Router();

// Admin: User customer directory (Protected with RBAC)
router.get('/', verifyAdminToken, checkPermission('users', 'view'), getAdminUsers);
router.patch('/:id/status', verifyAdminToken, checkPermission('users', 'edit'), updateUserStatus);
router.delete('/:id', verifyAdminToken, checkPermission('users', 'delete'), deleteUser);

export default router;
