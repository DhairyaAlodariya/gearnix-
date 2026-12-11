import { Router } from 'express';
import {
  getSubAdmins,
  addSubAdmin,
  updateSubAdmin,
  deleteSubAdmin,
  updateSubAdminPermissions
} from '../controllers/subAdminController.js';
import { verifyAdminToken, checkPermission } from '../middleware/authMiddleware.js';

const router = Router();

// Admin: Sub-Admin management & RBAC matrix (Protected)
router.get('/', verifyAdminToken, checkPermission('subadmins', 'view'), getSubAdmins);
router.post('/', verifyAdminToken, checkPermission('subadmins', 'create'), addSubAdmin);
router.put('/:id', verifyAdminToken, checkPermission('subadmins', 'edit'), updateSubAdmin);
router.delete('/:id', verifyAdminToken, checkPermission('subadmins', 'delete'), deleteSubAdmin);
router.put('/:id/permissions', verifyAdminToken, checkPermission('subadmins', 'edit'), updateSubAdminPermissions);

export default router;
