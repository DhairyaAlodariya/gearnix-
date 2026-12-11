import { useState } from 'react';
import { useAdmin } from '../AdminContext.jsx';
import './AdminSubAdmins.css';

const MODULES = [
  { id: 'dashboard', label: 'Dashboard & Analytics' },
  { id: 'categories', label: 'Category Management' },
  { id: 'products', label: 'Products & Inventory' },
  { id: 'orders', label: 'Orders & Payments' },
  { id: 'users', label: 'Customer Accounts' },
  { id: 'blogs', label: 'Blog & Content' },
  { id: 'subadmins', label: 'Sub-Admin Permissions' },
];

export default function AdminSubAdmins() {
  const { subAdmins, addSubAdmin, updateSubAdmin, deleteSubAdmin, hasPermission, adminUser } = useAdmin();

  const [modalMode, setModalMode] = useState(null); // 'add' | 'edit' | null
  const [editingSub, setEditingSub] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [formError, setFormError] = useState('');

  const initialPermissions = {
    dashboard: { view: true, create: false, edit: false, delete: false },
    categories: { view: true, create: false, edit: false, delete: false },
    products: { view: true, create: true, edit: true, delete: false },
    orders: { view: true, create: false, edit: false, delete: false },
    users: { view: false, create: false, edit: false, delete: false },
    blogs: { view: true, create: true, edit: true, delete: false },
    subadmins: { view: false, create: false, edit: false, delete: false },
  };

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Catalog & Inventory Manager',
    password: '',
    permissions: initialPermissions
  });

  const handleOpenAdd = () => {
    setFormError('');
    setFormData({
      name: '',
      email: '',
      role: 'Catalog & Inventory Manager',
      password: '',
      permissions: initialPermissions
    });
    setEditingSub(null);
    setModalMode('add');
  };

  const handleOpenEdit = (sub) => {
    setFormError('');
    setEditingSub(sub);
    setFormData({
      name: sub.name,
      email: sub.email,
      role: sub.role,
      password: '',
      permissions: sub.permissions || initialPermissions
    });
    setModalMode('edit');
  };

  const handlePermissionToggle = (moduleId, action) => {
    setFormData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [moduleId]: {
          ...prev.permissions[moduleId],
          [action]: !prev.permissions[moduleId]?.[action]
        }
      }
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!formData.name.trim() || !formData.email.trim()) return;

    if (modalMode === 'add' && (!formData.password || formData.password.length < 6)) {
      setFormError('Password must be at least 6 characters long.');
      return;
    }

    try {
      if (modalMode === 'add') {
        await addSubAdmin({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          role: formData.role,
          permissions: formData.permissions
        });
      } else if (modalMode === 'edit' && editingSub) {
        await updateSubAdmin(editingSub.id, {
          name: formData.name.trim(),
          email: formData.email.trim(),
          role: formData.role,
          ...(formData.password.trim() ? { password: formData.password } : {}),
          permissions: formData.permissions
        });
      }
      setModalMode(null);
    } catch (error) {
      setFormError(error.message || 'Unable to save the sub-admin.');
    }
  };

  const handleDelete = (id) => {
    deleteSubAdmin(id);
    setDeleteConfirmId(null);
  };

  if (!hasPermission('subadmins', 'view')) {
    return (
      <div className="admin-access-denied dash-card text-center py-5 my-4">
        <i className="fa-solid fa-shield-halved fa-3x text-warning mb-3"></i>
        <h2>Access Restricted</h2>
        <p className="text-muted">
          Your sub-admin account role (<strong>{adminUser?.role}</strong>) does not have permission to manage Sub-Admin Roles.
        </p>
      </div>
    );
  }

  return (
    <div className="admin-subadmins-page">
      {/* Page Header */}
      <div className="page-top-header">
        <div>
          <h1 className="page-top-title">SUB-ADMINS & ROLE PERMISSIONS (RBAC)</h1>
          <p className="page-top-sub">Assign granular module access rights, create staff accounts and enforce security protocols</p>
        </div>
        {hasPermission('subadmins', 'create') && (
          <button type="button" className="btn-add-primary" onClick={handleOpenAdd}>
            <i className="fa-solid fa-user-shield me-2"></i> Create Sub-Admin
          </button>
        )}
      </div>

      {/* Sub-Admins Table Card */}
      <div className="dash-card subadmins-card">
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>SUB-ADMIN NAME</th>
                <th>ASSIGNED ROLE</th>
                <th>MODULE PERMISSIONS SUMMARY</th>
                <th>LAST SIGN-IN</th>
                <th>STATUS</th>
                <th className="text-end">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {subAdmins.map(sub => {
                const activePermCount = Object.values(sub.permissions || {}).reduce((count, p) => {
                  return count + (p.view ? 1 : 0) + (p.create ? 1 : 0) + (p.edit ? 1 : 0) + (p.delete ? 1 : 0);
                }, 0);

                return (
                  <tr key={sub.id}>
                    <td>
                      <div className="user-profile-cell">
                        <div className="user-avatar-initials sub-shield">
                          <i className="fa-solid fa-shield"></i>
                        </div>
                        <div className="user-meta-wrap">
                          <strong className="user-name-text">{sub.name}</strong>
                          <span className="user-email-text">{sub.email}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="role-tag">{sub.role}</span>
                    </td>
                    <td>
                      <span className="perm-metric-badge">
                        <i className="fa-solid fa-key me-1 text-cyan"></i>
                        {activePermCount} Privileges Granted
                      </span>
                    </td>
                    <td>{sub.lastLogin}</td>
                    <td>
                      <span className="status-pill active">{sub.status}</span>
                    </td>
                    <td className="text-end">
                      <div className="action-buttons-wrap">
                        {hasPermission('subadmins', 'edit') && (
                          <button
                            type="button"
                            className="btn-action edit"
                            onClick={() => handleOpenEdit(sub)}
                            title="Edit permissions"
                          >
                            <i className="fa-solid fa-sliders"></i>
                          </button>
                        )}
                        {hasPermission('subadmins', 'delete') && (
                          <button
                            type="button"
                            className="btn-action delete"
                            onClick={() => setDeleteConfirmId(sub.id)}
                            title="Revoke access"
                          >
                            <i className="fa-regular fa-trash-can"></i>
                          </button>
                        )}
                        {!hasPermission('subadmins', 'edit') && !hasPermission('subadmins', 'delete') && (
                          <span className="text-muted" style={{ fontSize: '11px', fontStyle: 'italic' }}>View only</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Sub-Admin Modal */}
      {modalMode && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-box modal-lg sub-modal">
            <div className="admin-modal-header">
              <h3>{modalMode === 'add' ? 'Provision Sub-Admin Account' : 'Edit Role & Privileges'}</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setModalMode(null)}
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleSave} className="admin-modal-form">
              <div className="row g-3">
                <div className="col-md-6 form-group-admin">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Jordan Miller"
                    required
                  />
                </div>

                <div className="col-md-6 form-group-admin">
                  <label>Staff Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="jordan.m@gearnix.com"
                    required
                  />
                </div>
              </div>

              <div className="row g-3">
                <div className="col-md-6 form-group-admin">
                  <label>Functional Role Title</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  >
                    <option value="Catalog & Inventory Manager">Catalog & Inventory Manager</option>
                    <option value="Order Fulfillment & Support">Order Fulfillment & Support</option>
                    <option value="Marketing & Content Editor">Marketing & Content Editor</option>
                    <option value="Security & Compliance Auditor">Security & Compliance Auditor</option>
                  </select>
                </div>

                <div className="col-md-6 form-group-admin">
                  <label>{modalMode === 'add' ? 'Temporary Password' : 'Change Password (Optional)'}</label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder={modalMode === 'add' ? '••••••••' : 'Leave blank to preserve'}
                    required={modalMode === 'add'}
                    minLength={modalMode === 'add' ? 6 : undefined}
                  />
                </div>
              </div>

              {/* Granular Permission Matrix */}
              {formError && <p className="text-danger" role="alert">{formError}</p>}
              <div className="matrix-wrap mt-2">
                <label className="matrix-title">GRANULAR MODULE PERMISSIONS (RBAC)</label>
                <div className="matrix-table-wrap">
                  <table className="matrix-table">
                    <thead>
                      <tr>
                        <th>SYSTEM MODULE</th>
                        <th className="text-center">VIEW</th>
                        <th className="text-center">CREATE</th>
                        <th className="text-center">EDIT</th>
                        <th className="text-center">DELETE</th>
                      </tr>
                    </thead>
                    <tbody>
                      {MODULES.map(m => (
                        <tr key={m.id}>
                          <td className="module-name">{m.label}</td>
                          {['view', 'create', 'edit', 'delete'].map(action => {
                            const isChecked = Boolean(formData.permissions[m.id]?.[action]);
                            return (
                              <td key={action} className="text-center">
                                <label className="admin-checkbox-custom">
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => handlePermissionToggle(m.id, action)}
                                  />
                                  <span className="check-box-icon"></span>
                                </label>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="admin-modal-actions mt-3">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setModalMode(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-modal-save">
                  {modalMode === 'add' ? 'Provision Account' : 'Save Privileges'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirmId && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-box confirm-box text-center">
            <div className="confirm-icon text-danger">
              <i className="fa-solid fa-user-xmark"></i>
            </div>
            <h3>Revoke Sub-Admin Access?</h3>
            <p>This user will lose administrative login access immediately.</p>
            <div className="admin-modal-actions justify-content-center">
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setDeleteConfirmId(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-modal-danger"
                onClick={() => handleDelete(deleteConfirmId)}
              >
                Revoke Credentials
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
