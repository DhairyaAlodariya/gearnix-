import { useState, useMemo } from 'react';
import { NavLink, Link, Outlet, useNavigate, Navigate } from 'react-router-dom';
import { useAdmin } from './AdminContext.jsx';
import './AdminLayout.css';

export default function AdminLayout() {
  const { adminUser, logoutAdmin, totalOrders, hasPermission, isAdminLoggedIn } = useAdmin();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  if (!isAdminLoggedIn) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login');
  };

  // Filter visible items based on current admin user's module permissions
  const visibleNavItems = useMemo(() => {
    const navItems = [
      { to: '/admin/dashboard', icon: 'fa-solid fa-chart-pie', label: 'Dashboard', module: 'dashboard' },
      { to: '/admin/categories', icon: 'fa-solid fa-layer-group', label: 'Categories', module: 'categories' },
      { to: '/admin/products', icon: 'fa-solid fa-gamepad', label: 'Products', module: 'products' },
      { to: '/admin/orders', icon: 'fa-solid fa-box-archive', label: 'Orders & Payments', module: 'orders', badge: totalOrders },
      { to: '/admin/users', icon: 'fa-solid fa-users', label: 'Customers', module: 'users' },
      { to: '/admin/blogs', icon: 'fa-solid fa-newspaper', label: 'Blog Posts', module: 'blogs' },
      { to: '/admin/sub-admins', icon: 'fa-solid fa-shield-halved', label: 'Sub-Admins & RBAC', module: 'subadmins' },
    ];
    return navItems.filter(item => hasPermission(item.module, 'view'));
  }, [hasPermission, totalOrders]);

  const userAvatar = adminUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80';
  const userName = adminUser?.name || 'Administrator';
  const userRole = adminUser?.role || 'Super Admin';

  return (
    <div className="admin-wrapper">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div 
          className="admin-backdrop" 
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Admin Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar__header">
          <Link to="/admin/dashboard" className="admin-brand">
            <span className="admin-brand__icon">
              <i className="fa-solid fa-gamepad"></i>
            </span>
            <div className="admin-brand__text">
              <span className="brand-title">GEARNIX</span>
              <span className="brand-tag">CONTROL HUB</span>
            </div>
          </Link>
          <button 
            type="button" 
            className="sidebar-close-btn d-lg-none"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="admin-sidebar__nav">
          <div className="nav-section-label">MAIN NAVIGATION</div>
          <ul className="admin-nav-list">
            {visibleNavItems.map((item) => (
              <li key={item.to} className="admin-nav-item">
                <NavLink 
                  to={item.to} 
                  className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <i className={`admin-nav-icon ${item.icon}`}></i>
                  <span className="admin-nav-label">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="admin-nav-badge">{item.badge}</span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Sidebar Footer */}
        <div className="admin-sidebar__footer">
          <Link to="/" target="_blank" className="btn-visit-store">
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
            <span>View Live Store</span>
          </Link>

          <div className="admin-user-card">
            <img src={userAvatar} alt={userName} className="admin-avatar" />
            <div className="admin-user-info">
              <div className="admin-name">{userName}</div>
              <div className="admin-role-badge">{userRole}</div>
            </div>
            <button 
              type="button" 
              className="admin-logout-btn" 
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
            >
              <i className="fa-solid fa-arrow-right-from-bracket"></i>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="admin-main-wrap">
        {/* Top Header */}
        <header className="admin-topbar">
          <div className="topbar-left">
            <button 
              type="button" 
              className="sidebar-toggle-btn"
              onClick={() => setSidebarOpen(prev => !prev)}
              aria-label="Toggle navigation"
            >
              <i className="fa-solid fa-bars-staggered"></i>
            </button>
            
            <div className="topbar-search">
              <i className="fa-solid fa-magnifying-glass"></i>
              <input 
                type="text" 
                placeholder="Search orders, products, customers..." 
                className="topbar-search-input"
              />
            </div>
          </div>

          <div className="topbar-right">
            {/* Verified RBAC Badge */}
            <div className="admin-rbac-badge d-none d-sm-flex align-items-center me-2 px-3 py-1" style={{ background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.3)', borderRadius: '20px', fontSize: '12px', color: '#38bdf8', gap: '6px' }}>
              <i className="fa-solid fa-shield-halved"></i>
              <span>{userRole}</span>
            </div>

            {hasPermission('products', 'create') && (
              <Link to="/admin/products" className="btn-quick-add">
                <i className="fa-solid fa-plus"></i>
                <span>Add Product</span>
              </Link>
            )}

            <button type="button" className="topbar-icon-btn" title="System Notifications">
              <i className="fa-regular fa-bell"></i>
              <span className="pulse-dot"></span>
            </button>

            <div className="topbar-profile">
              <img src={userAvatar} alt={userName} className="topbar-avatar" />
              <div className="d-none d-md-flex flex-column text-start ms-2">
                <span className="topbar-username" style={{ fontSize: '13px', fontWeight: 700 }}>{userName}</span>
                <span className="text-cyan" style={{ fontSize: '11px', color: '#38bdf8' }}>{userRole}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Outlet Body */}
        <main className="admin-body">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
