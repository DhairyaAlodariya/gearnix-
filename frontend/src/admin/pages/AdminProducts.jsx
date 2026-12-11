import { useState, useMemo } from 'react';
import { useAdmin } from '../AdminContext.jsx';
import './AdminProducts.css';

export default function AdminProducts() {
  const { products, categories, addProduct, updateProduct, deleteProduct, hasPermission, adminUser } = useAdmin();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStockStatus, setSelectedStockStatus] = useState('All');

  const [modalMode, setModalMode] = useState(null); // 'add' | 'edit' | null
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Keyboards',
    price: '',
    comparePrice: '',
    stock: 25,
    image: '/images/2_3eb15383-0ff8-49c5-9fd5-bc75385bccfa_540x.webp',
  });

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCategory = selectedCategory === 'All' || p.category === selectedCategory;
      const stockStatus = p.stockStatus || (p.stock === 0 ? 'Out of Stock' : p.stock < 5 ? 'Low Stock' : 'In Stock');
      const matchStock = selectedStockStatus === 'All' || stockStatus === selectedStockStatus;
      return matchSearch && matchCategory && matchStock;
    });
  }, [products, searchTerm, selectedCategory, selectedStockStatus]);

  const handleOpenAdd = () => {
    setFormData({
      title: '',
      category: categories[0]?.name || 'Keyboards',
      price: '',
      comparePrice: '',
      stock: 25,
      image: '/images/2_3eb15383-0ff8-49c5-9fd5-bc75385bccfa_540x.webp',
    });
    setEditingProduct(null);
    setModalMode('add');
  };

  const handleOpenEdit = (prod) => {
    setEditingProduct(prod);
    setFormData({
      title: prod.title,
      category: prod.category,
      price: prod.price,
      comparePrice: prod.comparePrice || '',
      stock: prod.stock,
      image: prod.image,
    });
    setModalMode('edit');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.price) return;

    const categoryObj = categories.find(c => c.name === formData.category);
    const categorySlug = categoryObj ? categoryObj.slug : 'keyboards';

    if (modalMode === 'add') {
      addProduct({
        title: formData.title,
        category: formData.category,
        categorySlug,
        price: parseFloat(formData.price),
        comparePrice: formData.comparePrice ? parseFloat(formData.comparePrice) : null,
        stock: parseInt(formData.stock) || 0,
        image: formData.image,
        rating: 4.8
      });
    } else if (modalMode === 'edit' && editingProduct) {
      updateProduct(editingProduct.id, {
        title: formData.title,
        category: formData.category,
        categorySlug,
        price: parseFloat(formData.price),
        comparePrice: formData.comparePrice ? parseFloat(formData.comparePrice) : null,
        stock: parseInt(formData.stock) || 0,
        image: formData.image
      });
    }
    setModalMode(null);
  };

  const handleDelete = (id) => {
    deleteProduct(id);
    setDeleteConfirmId(null);
  };

  if (!hasPermission('products', 'view')) {
    return (
      <div className="admin-access-denied dash-card text-center py-5 my-4">
        <i className="fa-solid fa-shield-halved fa-3x text-warning mb-3"></i>
        <h2>Access Restricted</h2>
        <p className="text-muted">
          Your sub-admin account role (<strong>{adminUser?.role}</strong>) does not have permission to view or manage Products.
        </p>
      </div>
    );
  }

  return (
    <div className="admin-products-page">
      {/* Top Header */}
      <div className="page-top-header">
        <div>
          <h1 className="page-top-title">PRODUCTS & INVENTORY</h1>
          <p className="page-top-sub">Manage gaming hardware inventory, pricing, stock levels and catalogs</p>
        </div>
        {hasPermission('products', 'create') && (
          <button type="button" className="btn-add-primary" onClick={handleOpenAdd}>
            <i className="fa-solid fa-plus me-2"></i> Add New Product
          </button>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="dash-card filter-card">
        <div className="filters-row">
          <div className="search-filter-box">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input
              type="text"
              placeholder="Search by product name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="dropdown-filter-group">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="admin-select"
            >
              <option value="All">All Categories</option>
              {categories.map(c => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>

            <select
              value={selectedStockStatus}
              onChange={(e) => setSelectedStockStatus(e.target.value)}
              className="admin-select"
            >
              <option value="All">All Stock Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="dash-card products-table-card">
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>IMAGE</th>
                <th>PRODUCT TITLE</th>
                <th>CATEGORY</th>
                <th>PRICE</th>
                <th>STOCK</th>
                <th>STATUS</th>
                <th className="text-end">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map(p => (
                <tr key={p.id}>
                  <td>
                    <img src={p.image} alt={p.title} className="prod-thumbnail" />
                  </td>
                  <td>
                    <div className="prod-name-wrap">
                      <strong className="prod-title-cell">{p.title}</strong>
                      <span className="prod-id-cell">SKU: {p.id.toUpperCase()}</span>
                    </div>
                  </td>
                  <td>
                    <span className="prod-cat-pill">{p.category}</span>
                  </td>
                  <td>
                    <div className="prod-price-cell">
                      <strong className="curr-price">₹{(parseFloat(p.price) || 0).toFixed(2)}</strong>
                      {p.comparePrice && (
                        <span className="comp-price">₹{(parseFloat(p.comparePrice) || 0).toFixed(2)}</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className={`stock-count ${p.stock < 5 ? 'critical' : ''}`}>
                      {p.stock} units
                    </span>
                  </td>
                  <td>
                    <span className={`status-pill ${(p.stockStatus || (p.stock === 0 ? 'Out of Stock' : p.stock < 5 ? 'Low Stock' : 'In Stock')).toLowerCase().replace(/\s+/g, '-')}`}>
                      {p.stockStatus || (p.stock === 0 ? 'Out of Stock' : p.stock < 5 ? 'Low Stock' : 'In Stock')}
                    </span>
                  </td>
                  <td className="text-end">
                    <div className="action-buttons-wrap">
                      <a
                        href={`/product/${p.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-action view"
                        title="View full details on store"
                        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        <i className="fa-regular fa-eye"></i>
                      </a>
                      {hasPermission('products', 'edit') && (
                        <button
                          type="button"
                          className="btn-action edit"
                          onClick={() => handleOpenEdit(p)}
                          title="Edit product"
                        >
                          <i className="fa-regular fa-pen-to-square"></i>
                        </button>
                      )}
                      {hasPermission('products', 'delete') && (
                        <button
                          type="button"
                          className="btn-action delete"
                          onClick={() => setDeleteConfirmId(p.id)}
                          title="Delete product"
                        >
                          <i className="fa-regular fa-trash-can"></i>
                        </button>
                      )}
                      {!hasPermission('products', 'edit') && !hasPermission('products', 'delete') && (
                        <span className="text-muted" style={{ fontSize: '11px', fontStyle: 'italic' }}>Read only</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredProducts.length === 0 && (
          <div className="no-data-alert text-center py-5">
            <i className="fa-solid fa-box-open fa-2x mb-3 text-muted"></i>
            <p className="text-muted">No products match your filter criteria.</p>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {modalMode && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-box modal-lg">
            <div className="admin-modal-header">
              <h3>{modalMode === 'add' ? 'Add New Gaming Gear' : 'Edit Product'}</h3>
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
                <label>Product Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Apex HyperPulse Wireless Gaming Mouse"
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
                    {categories.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6 form-group-admin">
                  <label>Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="row g-3">
                <div className="col-md-6 form-group-admin">
                  <label>Selling Price (INR)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="149.99"
                    required
                  />
                </div>

                <div className="col-md-6 form-group-admin">
                  <label>Compare At / Original Price (INR)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.comparePrice}
                    onChange={(e) => setFormData({ ...formData, comparePrice: e.target.value })}
                    placeholder="189.99 (Optional discount)"
                  />
                </div>
              </div>

              <div className="form-group-admin">
                <label>Product Image Source</label>
                <select
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                >
                  <option value="/images/6_ffe55de6-1256-45b9-bca0-00f85957e64d_540x.webp">Eclipse RGB Mouse</option>
                  <option value="/images/1_1cdbd369-2009-4ac1-af11-43f178a69950_540x.webp">Nebula Quantum Mouse</option>
                  <option value="/images/2_3eb15383-0ff8-49c5-9fd5-bc75385bccfa_540x.webp">Galaxy Striker Keyboard</option>
                  <option value="/images/5_760423b4-94cc-4aaf-9c22-84dd3fec331a_540x.webp">Sentinel RGB Keyboard</option>
                  <option value="/images/img-1-9.webp">Phantom Elite Headset Pro</option>
                  <option value="/images/img-1-8_1080x.webp">Quantum Spatial Headphones</option>
                  <option value="/images/img-1-16_900x.webp">Quantum Vanguard Gamepad</option>
                  <option value="/images/img-1-7_1080x.webp">Vortex Wireless Controller</option>
                </select>
                <div className="image-preview-admin mt-2">
                  <img src={formData.image} alt="Preview" />
                </div>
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
                  {modalMode === 'add' ? 'Publish Product' : 'Save Changes'}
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
              <i className="fa-solid fa-trash-can"></i>
            </div>
            <h3>Remove Product from Catalog?</h3>
            <p>This item will be deleted from the store and won't appear on customer pages.</p>
            <div className="admin-modal-actions justify-content-center">
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setDeleteConfirmId(null)}
              >
                No, Keep
              </button>
              <button
                type="button"
                className="btn-modal-danger"
                onClick={() => handleDelete(deleteConfirmId)}
              >
                Yes, Delete Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
