import pool, { executeSP } from '../config/db.js';

/**
 * GET /api/admin/users
 * Admin: All users with aggregated order metrics
 */
export const getAdminUsers = async (_req, res) => {
  try {
    const rows = await executeSP('sp_GetUsers');
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('[getAdminUsers]', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch users.' });
  }
};

/**
 * PATCH /api/admin/users/:id/status
 * Admin: Update user status (Active or Blocked) via sp_UpdateUserStatus
 */
export const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const validStatuses = ['Active', 'Blocked'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Invalid status. Valid: ${validStatuses.join(', ')}` });
    }

    const rows = await executeSP('sp_UpdateUserStatus', [id, status]);
    if (!rows || rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.json({ success: true, message: `User status updated to '${status}'.`, data: rows[0] });
  } catch (error) {
    console.error('[updateUserStatus]', error.message);
    res.status(500).json({ success: false, message: 'Failed to update user status.' });
  }
};

/**
 * DELETE /api/admin/users/:id
 * Admin: Delete customer account via sp_DeleteUser
 */
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await executeSP('sp_DeleteUser', [id]);
    const affected = rows?.[0]?.affected_rows ?? 0;
    if (affected === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.json({ success: true, message: 'User deleted successfully.' });
  } catch (error) {
    console.error('[deleteUser]', error.message);
    res.status(500).json({ success: false, message: 'Failed to delete user.' });
  }
};
