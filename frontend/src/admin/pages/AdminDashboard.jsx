import { Link } from 'react-router-dom';
import { useAdmin } from '../AdminContext.jsx';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const { totalRevenue, totalOrders, totalProductsCount, totalUsersCount, orders, products, hasPermission } = useAdmin();

  return (
    <div className="admin-dashboard-page">
      {/* Page Header */}
      <div className="dash-header">
        <div>
          <h1 className="dash-title">DASHBOARD OVERVIEW</h1>
          <p className="dash-subtitle">Real-time summary of payments, orders, products and registered customers</p>
        </div>
        <div className="dash-header-actions">
          {hasPermission('products', 'create') && (
            <Link to="/admin/products" className="btn-dash-primary">
              <i className="fa-solid fa-plus me-2"></i> Add Product
            </Link>
          )}
        </div>
      </div>

      {/* Task-Focused Live Metrics Grid */}
      <div className="dash-metrics-grid">
        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Total Payments Received</span>
            <div className="metric-icon blue">
              <i className="fa-solid fa-indian-rupee-sign"></i>
            </div>
          </div>
          <div className="metric-value">₹{Number(totalRevenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
          <div className="metric-bottom">
            <span className="text-muted">Razorpay Gateway volume</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Total Orders</span>
            <div className="metric-icon green">
              <i className="fa-solid fa-box-open"></i>
            </div>
          </div>
          <div className="metric-value">{totalOrders}</div>
          <div className="metric-bottom">
            <span className="text-muted">Purchases placed by users</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Products in Catalog</span>
            <div className="metric-icon amber">
              <i className="fa-solid fa-gamepad"></i>
            </div>
          </div>
          <div className="metric-value">{totalProductsCount}</div>
          <div className="metric-bottom">
            <span className="text-muted">Active hardware inventory</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Registered Customers</span>
            <div className="metric-icon blue">
              <i className="fa-solid fa-users"></i>
            </div>
          </div>
          <div className="metric-value">{totalUsersCount}</div>
          <div className="metric-bottom">
            <span className="text-muted">Landing page auth signups</span>
          </div>
        </div>
      </div>

      {/* Quick Action Shortcuts */}
      <div className="dash-shortcuts-card dash-card p-3 mb-4">
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
          <span className="text-muted fw-bold" style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Quick Shortcuts:
          </span>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/admin/categories" className="btn btn-sm" style={{ background: '#1f2937', color: '#93c5fd', border: '1px solid #374151', fontSize: '12px' }}>
              <i className="fa-solid fa-layer-group me-1"></i> Categories
            </Link>
            <Link to="/admin/products" className="btn btn-sm" style={{ background: '#1f2937', color: '#93c5fd', border: '1px solid #374151', fontSize: '12px' }}>
              <i className="fa-solid fa-gamepad me-1"></i> Products
            </Link>
            <Link to="/admin/orders" className="btn btn-sm" style={{ background: '#1f2937', color: '#93c5fd', border: '1px solid #374151', fontSize: '12px' }}>
              <i className="fa-solid fa-box-archive me-1"></i> Orders & Payments
            </Link>
            <Link to="/admin/users" className="btn btn-sm" style={{ background: '#1f2937', color: '#93c5fd', border: '1px solid #374151', fontSize: '12px' }}>
              <i className="fa-solid fa-users me-1"></i> Customer List
            </Link>
            <Link to="/admin/blogs" className="btn btn-sm" style={{ background: '#1f2937', color: '#93c5fd', border: '1px solid #374151', fontSize: '12px' }}>
              <i className="fa-solid fa-newspaper me-1"></i> Blogs
            </Link>
            <Link to="/admin/sub-admins" className="btn btn-sm" style={{ background: '#1f2937', color: '#93c5fd', border: '1px solid #374151', fontSize: '12px' }}>
              <i className="fa-solid fa-shield-halved me-1"></i> Sub-Admins & Roles
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Orders & Products Row */}
      <div className="dash-row">
        {/* Recent Orders & Payments Table */}
        <div className="dash-card recent-orders-card flex-grow-1">
          <div className="dash-card-header">
            <div>
              <h2 className="dash-card-title">Recent Customer Payments & Orders</h2>
              <span className="dash-card-sub">Track who paid what amount via Razorpay</span>
            </div>
            <Link to="/admin/orders" className="view-all-link">
              View All Orders <i className="fa-solid fa-angle-right ms-1"></i>
            </Link>
          </div>

          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ORDER ID</th>
                  <th>CUSTOMER</th>
                  <th>DATE</th>
                  <th>TOTAL PAID</th>
                  <th>PAYMENT</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map(o => (
                  <tr key={o.id}>
                    <td>
                      <span className="order-id-badge">{o.id}</span>
                    </td>
                    <td>
                      <div className="customer-cell">
                        <span className="customer-name">{o.customer}</span>
                        <span className="customer-email">{o.email}</span>
                      </div>
                    </td>
                    <td>{(String(o.date || '').split(' ')[0] || 'Recent')}</td>
                    <td>
                      <strong className="order-price" style={{ color: '#38bdf8' }}>₹{(parseFloat(o.total) || 0).toFixed(2)}</strong>
                    </td>
                    <td>
                      <span className={`payment-pill ${o.paymentStatus === 'Paid' ? 'paid' : 'pending'}`}>
                        {o.paymentMethod || 'Razorpay'}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge status-${(o.orderStatus || 'Processing').toLowerCase()}`}>
                        {o.orderStatus || 'Processing'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Catalog Snapshot */}
        <div className="dash-card top-products-card" style={{ maxWidth: '420px', minWidth: '320px' }}>
          <div className="dash-card-header">
            <div>
              <h2 className="dash-card-title">Catalog Snapshot</h2>
              <span className="dash-card-sub">Current hardware inventory</span>
            </div>
            <Link to="/admin/products" className="view-all-link">
              View All <i className="fa-solid fa-angle-right ms-1"></i>
            </Link>
          </div>

          <div className="top-prods-list">
            {products.slice(0, 5).map(p => (
              <div key={p.id} className="top-prod-item">
                <img src={p.image} alt={p.title} className="top-prod-img" />
                <div className="top-prod-details">
                  <div className="top-prod-title">{p.title}</div>
                  <div className="top-prod-meta">
                    <span>{p.category}</span> • <span style={{ color: '#38bdf8' }}>₹{(parseFloat(p.price) || 0).toFixed(2)}</span>
                  </div>
                </div>
                <div className="top-prod-sales">
                  <span className="stock-qty">{p.stock} pcs</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
