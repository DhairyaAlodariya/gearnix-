import { useState } from 'react';
import { useAdmin } from '../AdminContext.jsx';
import './AdminCategories.css';

export default function AdminCategories() {
  const { categories, addCategory, updateCategory, deleteCategory, hasPermission, adminUser } = useAdmin();

  const [modalMode, setModalMode] = useState(null); // 'add' | 'edit' | null
  const [editingCategory, setEditingCategory] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    image: '/images/img-1-3_580x.webp',
    status: 'Active'
  });

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      slug: '',
      image: '/images/img-1-3_580x.webp',
      status: 'Active'
    });
    setEditingCategory(null);
    setModalMode('add');
  };

  const handleOpenEdit = (cat) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name,
      slug: cat.slug,
      image: cat.image,
      status: cat.status
    });
    setModalMode('edit');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (modalMode === 'add') {
      addCategory({
        name: formData.name,
        slug: formData.slug || formData.name.toLowerCase().replace(/\s+/g, '-'),
        image: formData.image,
        status: formData.status
      });
    } else if (modalMode === 'edit' && editingCategory) {
      updateCategory(editingCategory.id, {
        name: formData.name,
        slug: formData.slug || formData.name.toLowerCase().replace(/\s+/g, '-'),
        image: formData.image,
        status: formData.status
      });
    }
    setModalMode(null);
  };

  const handleDelete = (id) => {
    deleteCategory(id);
    setDeleteConfirmId(null);
  };

  if (!hasPermission('categories', 'view')) {
    return (
      <div className="admin-access-denied dash-card text-center py-5 my-4">
        <i className="fa-solid fa-shield-halved fa-3x text-warning mb-3"></i>
        <h2>Access Restricted</h2>
        <p className="text-muted">
          Your sub-admin account role (<strong>{adminUser?.role}</strong>) does not have permission to view or manage Categories.
        </p>
      </div>
    );
  }

  return (
    <div className="admin-categories-page">
      {/* Page Header */}
      <div className="page-top-header">
        <div>
          <h1 className="page-top-title">CATEGORY MANAGEMENT</h1>
          <p className="page-top-sub">Organize your esports hardware collections, slugs and catalog hierarchy</p>
        </div>
        {hasPermission('categories', 'create') && (
          <button type="button" className="btn-add-primary" onClick={handleOpenAdd}>
            <i className="fa-solid fa-plus me-2"></i> Create New Category
          </button>
        )}
      </div>

      {/* Categories Cards / Table */}
      <div className="dash-card categories-card">
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>IMAGE</th>
                <th>CATEGORY NAME</th>
                <th>SLUG</th>
                <th>LINKED PRODUCTS</th>
                <th>STATUS</th>
                <th className="text-end">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td>
                    <img src={cat.image} alt={cat.name} className="cat-thumbnail" />
                  </td>
                  <td>
                    <strong className="cat-name-cell">{cat.name}</strong>
                  </td>
                  <td>
                    <span className="slug-cell">/collections/{cat.slug}</span>
                  </td>
                  <td>
                    <span className="count-pill">{cat.productCount ?? cat.product_count ?? 0} Products</span>
                  </td>
                  <td>
                    <span className={`status-pill ${cat.status === 'Active' ? 'active' : 'inactive'}`}>
                      {cat.status}
                    </span>
                  </td>
                  <td className="text-end">
                    <div className="action-buttons-wrap">
                      {hasPermission('categories', 'edit') && (
                        <button 
                          type="button" 
                          className="btn-action edit"
                          onClick={() => handleOpenEdit(cat)}
                          title="Edit category"
                        >
                          <i className="fa-regular fa-pen-to-square"></i>
                        </button>
                      )}
                      {hasPermission('categories', 'delete') && (
                        <button 
                          type="button" 
                          className="btn-action delete"
                          onClick={() => setDeleteConfirmId(cat.id)}
                          title="Delete category"
                        >
                          <i className="fa-regular fa-trash-can"></i>
                        </button>
                      )}
                      {!hasPermission('categories', 'edit') && !hasPermission('categories', 'delete') && (
                        <span className="text-muted" style={{ fontSize: '11px', fontStyle: 'italic' }}>Read only</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Category Modal */}
      {modalMode && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-box">
            <div className="admin-modal-header">
              <h3>{modalMode === 'add' ? 'Create New Category' : 'Edit Category'}</h3>
              <button 
                type="button" 
                className="modal-close-btn"
                onClick={() => setModalMode(null)}
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleSave} className="admin-modal-form">
              <div className="form-group-admin">
                <label>Category Title</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setFormData({
                      ...formData,
                      name,
                      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
                    });
                  }}
                  placeholder="e.g. Gaming Keyboards"
                  required
                />
              </div>

              <div className="form-group-admin">
                <label>URL Slug</label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="e.g. gaming-keyboards"
                  required
                />
              </div>

              <div className="form-group-admin">
                <label>Cover Image Source</label>
                <select
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                >
                  <option value="/images/img-1-3_580x.webp">Keyboards Banner Image</option>
                  <option value="/images/img-1-4_580x.webp">Gaming Mouse Banner Image</option>
                  <option value="/images/img-1-5_580x.webp">Headphones Banner Image</option>
                  <option value="/images/img-1-6_580x.webp">Controllers Banner Image</option>
                  <option value="/images/img-1-16_900x.webp">Pro Gamepad Banner Image</option>
                </select>
                <div className="image-preview-admin mt-2">
                  <img src={formData.image} alt="Preview" />
                </div>
              </div>

              <div className="form-group-admin">
                <label>Visibility Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="Active">Active (Visible on Storefront)</option>
                  <option value="Hidden">Hidden (Draft)</option>
                </select>
              </div>

              <div className="admin-modal-actions">
                <button 
                  type="button" 
                  className="btn-modal-cancel" 
                  onClick={() => setModalMode(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-modal-save">
                  {modalMode === 'add' ? 'Save Category' : 'Update Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-box confirm-box text-center">
            <div className="confirm-icon text-danger">
              <i className="fa-solid fa-triangle-exclamation"></i>
            </div>
            <h3>Delete this Category?</h3>
            <p>Products assigned to this category will become unassigned. This action cannot be reversed.</p>
            <div className="admin-modal-actions justify-content-center">
              <button 
                type="button" 
                className="btn-modal-cancel"
                onClick={() => setDeleteConfirmId(null)}
              >
                No, Keep it
              </button>
              <button 
                type="button" 
                className="btn-modal-danger"
                onClick={() => handleDelete(deleteConfirmId)}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
