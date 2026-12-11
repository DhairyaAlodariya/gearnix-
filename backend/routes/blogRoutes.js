import { Router } from 'express';
import {
  getBlogs,
  getBlogBySlug,
  addBlog,
  updateBlog,
  deleteBlog
} from '../controllers/blogController.js';
import { verifyAdminToken, checkPermission } from '../middleware/authMiddleware.js';

const router = Router();

// Public: All blogs & single blog
router.get('/', getBlogs);
router.get('/:slug', getBlogBySlug);

// Admin: CRUD (Protected with RBAC)
router.post('/', verifyAdminToken, checkPermission('blogs', 'create'), addBlog);
router.put('/:id', verifyAdminToken, checkPermission('blogs', 'edit'), updateBlog);
router.delete('/:id', verifyAdminToken, checkPermission('blogs', 'delete'), deleteBlog);

export default router;
