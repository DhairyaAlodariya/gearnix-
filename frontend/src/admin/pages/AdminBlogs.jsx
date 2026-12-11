import { useState } from 'react';
import { useAdmin } from '../AdminContext.jsx';
import './AdminBlogs.css';

export default function AdminBlogs() {
  const { blogs, addBlog, updateBlog, deleteBlog, hasPermission, adminUser } = useAdmin();

  const [modalMode, setModalMode] = useState(null); // 'add' | 'edit' | null
  const [editingBlog, setEditingBlog] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    author: 'Admin Vance',
    category: 'Hardware',
    image: '/images/IMG_9-min_802x604_crop_center.webp',
    content: '',
    status: 'Published'
  });

  const handleOpenAdd = () => {
    setFormData({
      title: '',
      author: 'Admin Vance',
      category: 'Hardware',
      image: '/images/IMG_9-min_802x604_crop_center.webp',
      content: '',
      status: 'Published'
    });
    setEditingBlog(null);
    setModalMode('add');
  };

  const handleOpenEdit = (b) => {
    setEditingBlog(b);
    setFormData({
      title: b.title,
      author: b.author,
      category: b.category,
      image: b.image,
      content: b.content,
      status: b.status || 'Published'
    });
    setModalMode('edit');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    if (modalMode === 'add') {
      addBlog({
        ...formData
      });
    } else if (modalMode === 'edit' && editingBlog) {
      updateBlog(editingBlog.id, {
        ...formData
      });
    }
    setModalMode(null);
  };

  const handleDelete = (id) => {
    deleteBlog(id);
    setDeleteConfirmId(null);
  };

  if (!hasPermission('blogs', 'view')) {
    return (
      <div className="admin-access-denied dash-card text-center py-5 my-4">
        <i className="fa-solid fa-shield-halved fa-3x text-warning mb-3"></i>
        <h2>Access Restricted</h2>
        <p className="text-muted">
          Your sub-admin account role (<strong>{adminUser?.role}</strong>) does not have permission to view or manage Blogs.
        </p>
      </div>
    );
  }

  return (
    <div className="admin-blogs-page">
      {/* Top Header */}
      <div className="page-top-header">
        <div>
          <h1 className="page-top-title">BLOG POSTS & ARTICLES</h1>
          <p className="page-top-sub">Publish esports equipment reviews, guides and company announcements</p>
        </div>
        {hasPermission('blogs', 'create') && (
          <button type="button" className="btn-add-primary" onClick={handleOpenAdd}>
            <i className="fa-solid fa-plus me-2"></i> Write New Article
          </button>
        )}
      </div>

      {/* Blogs Table */}
      <div className="dash-card blogs-table-card">
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>BANNER</th>
                <th>POST TITLE</th>
                <th>CATEGORY</th>
                <th>AUTHOR</th>
                <th>DATE</th>
                <th>READS</th>
                <th>STATUS</th>
                <th className="text-end">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {blogs.map(b => (
                <tr key={b.id}>
                  <td>
                    <img src={b.image} alt={b.title} className="blog-thumbnail" />
                  </td>
                  <td>
                    <strong className="blog-title-cell">{b.title}</strong>
                  </td>
                  <td>
                    <span className="blog-cat-tag">{b.category}</span>
                  </td>
                  <td>{b.author}</td>
                  <td>{b.date}</td>
                  <td>
                    <span className="views-count">
                      <i className="fa-regular fa-eye me-1"></i> {(b.views || 0).toLocaleString()}
                    </span>
                  </td>
                  <td>
                    <span className="status-pill active">{b.status || 'Published'}</span>
                  </td>
                  <td className="text-end">
                    <div className="action-buttons-wrap">
                      <a
                        href={`/blogs/${b.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-action view"
                        title="View published article"
                        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        <i className="fa-regular fa-eye"></i>
                      </a>
                      {hasPermission('blogs', 'edit') && (
                        <button
                          type="button"
                          className="btn-action edit"
                          onClick={() => handleOpenEdit(b)}
                          title="Edit article"
                        >
                          <i className="fa-regular fa-pen-to-square"></i>
                        </button>
                      )}
                      {hasPermission('blogs', 'delete') && (
                        <button
                          type="button"
                          className="btn-action delete"
                          onClick={() => setDeleteConfirmId(b.id)}
                          title="Delete article"
                        >
                          <i className="fa-regular fa-trash-can"></i>
                        </button>
                      )}
                      {!hasPermission('blogs', 'edit') && !hasPermission('blogs', 'delete') && (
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

      {/* Add / Edit Blog Modal */}
      {modalMode && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-box modal-lg">
            <div className="admin-modal-header">
              <h3>{modalMode === 'add' ? 'Draft New Article' : 'Edit Article'}</h3>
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
                <label>Article Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Next-Gen Optical Gaming Switches Explained"
                  required
                />
              </div>

              <div className="row g-3">
                <div className="col-md-6 form-group-admin">
                  <label>Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="Hardware">Hardware</option>
                    <option value="Guides">Guides</option>
                    <option value="Esports">Esports</option>
                    <option value="Analysis">Analysis</option>
                  </select>
                </div>

                <div className="col-md-6 form-group-admin">
                  <label>Author Display Name</label>
                  <input
                    type="text"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group-admin">
                <label>Article Summary / Content</label>
                <textarea
                  rows="4"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Write article overview or paragraphs..."
                  required
                ></textarea>
              </div>

              <div className="form-group-admin">
                <label>Featured Image</label>
                <select
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                >
                  <option value="/images/IMG_9-min_802x604_crop_center.webp">Esports Setup & Hardware</option>
                  <option value="/images/IMG_8-min_802x604_crop_center.webp">Wireless Mouse Sensor</option>
                  <option value="/images/IMG_7-min_802x604_crop_center.webp">Tournament Esports Headset</option>
                  <option value="/images/IMG_6-min_802x604_crop_center.webp">Pro Gaming Accessories</option>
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
                  {modalMode === 'add' ? 'Publish Article' : 'Save Changes'}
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
              <i className="fa-solid fa-trash-can"></i>
            </div>
            <h3>Delete this Article?</h3>
            <p>This blog post will be permanently unpublished.</p>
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
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
