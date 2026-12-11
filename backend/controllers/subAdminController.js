import bcrypt from 'bcryptjs';
import { executeSP } from '../config/db.js';

/**
 * GET /api/admin/sub-admins
 * Admin: All sub-admins with permission matrices
 */
export const getSubAdmins = async (_req, res) => {
  try {
    const rows = await executeSP('sp_GetSubAdmins');
    const result = rows.map(sub => {
      let permissions = sub.permissions;
      if (typeof permissions === 'string') {
        try {
          permissions = JSON.parse(permissions);
        } catch {
          permissions = {};
        }
      }
      return {
        id: sub.id,
        name: sub.name,
        email: sub.email,
        role: sub.role,
        avatar: sub.avatar,
        status: sub.status || 'Active',
        last_login: sub.last_login,
        created_at: sub.created_at,
        permissions: permissions || {}
      };
    });

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('[getSubAdmins]', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch sub-admins.' });
  }
};

/**
 * POST /api/admin/sub-admins
 * Admin: Create sub-admin with RBAC permissions
 */
export const addSubAdmin = async (req, res) => {
  try {
    const { name, email, password, role, permissions, avatar } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Name, email, password, and role are required.' });
    }

    const id = `sub-${Date.now()}`;
    const hashedPassword = await bcrypt.hash(password, 10);

    const rows = await executeSP('sp_AddSubAdmin', [
      id,
      name,
      email,
      hashedPassword,
      role,
      avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80'
    ]);

    // Set permissions for all 7 modules
    if (permissions && typeof permissions === 'object') {
      const modules = ['dashboard', 'categories', 'products', 'orders', 'users', 'blogs', 'subadmins'];
      for (const mod of modules) {
        const perm = permissions[mod] || {};
        await executeSP('sp_SetModulePermission', [
          id, mod,
          perm.view ? 1 : 0,
          perm.create ? 1 : 0,
          perm.edit ? 1 : 0,
          perm.delete ? 1 : 0
        ]);
      }
    }

    res.status(201).json({
      success: true,
      message: `Sub-admin '${name}' created successfully.`,
      data: { ...rows[0], permissions }
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'A sub-admin with this email already exists.' });
    }
    console.error('[addSubAdmin]', error.message);
    res.status(500).json({ success: false, message: 'Failed to create sub-admin.' });
  }
};

/**
 * PUT /api/admin/sub-admins/:id
 * Admin: Update sub-admin details, optional password, and permissions
 */
export const updateSubAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, avatar, password, permissions } = req.body;

    let hashedPassword = null;
    if (password && password.trim()) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    const rows = await executeSP('sp_UpdateSubAdmin', [
      id,
      name || null,
      email || null,
      role || null,
      avatar || null,
      hashedPassword
    ]);

    if (!rows || rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Sub-admin not found.' });
    }

    // Update permissions if provided
    if (permissions && typeof permissions === 'object') {
      const modules = ['dashboard', 'categories', 'products', 'orders', 'users', 'blogs', 'subadmins'];
      for (const mod of modules) {
        const perm = permissions[mod] || {};
        await executeSP('sp_SetModulePermission', [
          id, mod,
          perm.view ? 1 : 0,
          perm.create ? 1 : 0,
          perm.edit ? 1 : 0,
          perm.delete ? 1 : 0
        ]);
      }
    }

    res.json({ success: true, message: 'Sub-admin updated successfully.', data: rows[0] });
  } catch (error) {
    console.error('[updateSubAdmin]', error.message);
    res.status(500).json({ success: false, message: 'Failed to update sub-admin.' });
  }
};

/**
 * DELETE /api/admin/sub-admins/:id
 * Admin: Delete sub-admin and their permissions
 */
export const deleteSubAdmin = async (req, res) => {
  try {
    await executeSP('sp_DeleteSubAdmin', [req.params.id]);
    res.json({ success: true, message: 'Sub-admin deleted successfully.' });
  } catch (error) {
    console.error('[deleteSubAdmin]', error.message);
    res.status(500).json({ success: false, message: 'Failed to delete sub-admin.' });
  }
};

/**
 * PUT /api/admin/sub-admins/:id/permissions
 * Admin: Update module permissions
 */
export const updateSubAdminPermissions = async (req, res) => {
  try {
    const { id } = req.params;
    const { permissions } = req.body;

    if (!permissions || typeof permissions !== 'object') {
      return res.status(400).json({ success: false, message: 'Permissions object required.' });
    }

    const modules = ['dashboard', 'categories', 'products', 'orders', 'users', 'blogs', 'subadmins'];
    for (const mod of modules) {
      const perm = permissions[mod] || {};
      await executeSP('sp_SetModulePermission', [
        id, mod,
        perm.view ? 1 : 0,
        perm.create ? 1 : 0,
        perm.edit ? 1 : 0,
        perm.delete ? 1 : 0
      ]);
    }

    res.json({ success: true, message: 'Permissions updated successfully.' });
  } catch (error) {
    console.error('[updateSubAdminPermissions]', error.message);
    res.status(500).json({ success: false, message: 'Failed to update permissions.' });
  }
};
