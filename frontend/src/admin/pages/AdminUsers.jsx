import { useState, useMemo } from 'react';
import { useAdmin } from '../AdminContext.jsx';
import './AdminUsers.css';

export default function AdminUsers() {
  const { users, orders, hasPermission, adminUser, updateUserStatus } = useAdmin();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);

  const filteredUsers = useMemo(() => {
    return users.filter(u =>
      (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [users, searchTerm]);

  const handleToggleStatus = async (user) => {
    const newStatus = user.status === 'Active' ? 'Blocked' : 'Active';
    if (updateUserStatus) {
      await updateUserStatus(user.id, newStatus);
      if (selectedUser && selectedUser.id === user.id) {
        setSelectedUser(prev => ({ ...prev, status: newStatus }));
      }
    }
  };

  if (!hasPermission('users', 'view')) {
    return (
      <div className="admin-access-denied dash-card text-center py-5 my-4">
        <i className="fa-solid fa-shield-halved fa-3x text-warning mb-3"></i>
        <h2>Access Restricted</h2>
        <p className="text-muted">
          Your sub-admin account role (<strong>{adminUser?.role}</strong>) does not have permission to view Customer Accounts.
        </p>
      </div>
    );
  }

  return (
    <div className="admin-users-page">
      {/* Page Header */}
      <div className="page-top-header">
        <div>
          <h1 className="page-top-title">CUSTOMER DIRECTORY</h1>
          <p className="page-top-sub">View registered esports players, customer lifetime values and shopping history</p>
        </div>
        <div className="users-stat-pill">
          <i className="fa-solid fa-users text-cyan me-2"></i>
          <span>{users.length} Registered Accounts</span>
        </div>
      </div>

      {/* Filter Card */}
      <div className="dash-card filter-card">
        <div className="search-filter-box">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input
            type="text"
            placeholder="Search by customer name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Users Table Card */}
      <div className="dash-card users-table-card">
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>CUSTOMER</th>
                <th>JOINED DATE</th>
                <th>ORDERS PLACED</th>
                <th>LIFETIME SPEND</th>
                <th>ACCOUNT STATUS</th>
                <th className="text-end">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(u => (
                <tr key={u.id}>
                  <td>
                    <div className="user-profile-cell">
                      <div className="user-avatar-initials">
                        {((u.name || 'User').trim().split(/\s+/).map(n => n[0] || '').join('').toUpperCase() || 'U').substring(0, 2)}
                      </div>
                      <div className="user-meta-wrap">
                        <strong className="user-name-text">{u.name}</strong>
                        <span className="user-email-text">{u.email}</span>
                      </div>
                    </div>
                  </td>
                  <td>{u.joined || 'Recent'}</td>
                  <td>
                    <span className="count-pill">{u.ordersCount || 0} orders</span>
                  </td>
                  <td>
                    <strong className="user-spent-text">₹{(parseFloat(u.totalSpent) || 0).toFixed(2)}</strong>
                  </td>
                  <td>
                    <span className={`status-pill ${u.status === 'Active' ? 'active' : 'inactive'}`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="text-end">
                    <div className="d-flex justify-content-end gap-1">
                      {hasPermission('users', 'edit') && (
                        <button
                          type="button"
                          className="btn-action"
                          style={{
                            color: u.status === 'Active' ? '#f87171' : '#4ade80',
                            border: `1px solid ${u.status === 'Active' ? 'rgba(248,113,113,0.3)' : 'rgba(74,222,128,0.3)'}`
                          }}
                          onClick={() => handleToggleStatus(u)}
                          title={u.status === 'Active' ? 'Block customer' : 'Activate customer'}
                        >
                          <i className={u.status === 'Active' ? 'fa-solid fa-user-slash' : 'fa-solid fa-user-check'}></i>
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-action edit"
                        onClick={() => setSelectedUser(u)}
                        title="View customer profile"
                      >
                        <i className="fa-regular fa-id-card"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="no-data-alert text-center py-5">
            <i className="fa-solid fa-users-slash fa-2x mb-3 text-muted"></i>
            <p className="text-muted">No registered customer accounts found.</p>
          </div>
        )}
      </div>

      {/* User Details Modal */}
      {selectedUser && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-box">
            <div className="admin-modal-header">
              <h3>Customer Account Profile</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedUser(null)}
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div className="user-modal-body p-4">
              <div className="text-center mb-4">
                <div className="user-large-avatar mx-auto mb-3">
                  {((selectedUser.name || 'User').trim().split(/\s+/).map(n => n[0] || '').join('').toUpperCase() || 'U').substring(0, 2)}
                </div>
                <h4 className="text-white mb-1">{selectedUser.name}</h4>
                <p className="text-muted mb-0">{selectedUser.email}</p>
                <span className="status-pill active mt-2 d-inline-block">{selectedUser.status} Member</span>
              </div>

              <div className="user-stats-strip mb-4">
                <div className="stat-box">
                  <span className="stat-label">Orders</span>
                  <span className="stat-num">{selectedUser.ordersCount}</span>
                </div>
                <div className="stat-box">
                  <span className="stat-label">Total Spent</span>
                  <span className="stat-num text-cyan">₹{(parseFloat(selectedUser.totalSpent) || 0).toFixed(2)}</span>
                </div>
                <div className="stat-box">
                  <span className="stat-label">Member Since</span>
                  <span className="stat-num">{selectedUser.joined}</span>
                </div>
              </div>

              <div className="user-note-block mb-3">
                <i className="fa-solid fa-credit-card text-info me-2"></i>
                <strong style={{ fontSize: '13px', color: '#e2e8f0' }}>Customer Payment &amp; Order History</strong>
              </div>

              {/* User Orders / Payment Breakdown */}
              {(() => {
                const userOrders = (orders || []).filter(o =>
                  o.user_id === selectedUser.id ||
                  o.email?.toLowerCase() === selectedUser.email?.toLowerCase() ||
                  o.customer_email?.toLowerCase() === selectedUser.email?.toLowerCase()
                );

                if (userOrders.length === 0) {
                  return (
                    <p className="text-muted text-center py-2" style={{ fontSize: '13px' }}>
                      No checkout payments recorded yet for this customer.
                    </p>
                  );
                }

                return (
                  <div className="table-responsive mb-3" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                    <table className="admin-table" style={{ fontSize: '12px' }}>
                      <thead>
                        <tr>
                          <th>ORDER</th>
                          <th>PAYMENT METHOD</th>
                          <th>AMOUNT</th>
                          <th>STATUS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {userOrders.map(ord => (
                          <tr key={ord.id}>
                            <td>
                              <strong>{ord.orderNumber || ord.order_number || ord.id}</strong>
                            </td>
                            <td>
                              <span>{ord.paymentMethod || ord.payment_method || 'Razorpay'}</span>
                            </td>
                            <td>
                              <strong className="text-cyan">₹{(parseFloat(ord.total) || 0).toFixed(2)}</strong>
                            </td>
                            <td>
                              <span className={`status-pill ${ord.paymentStatus === 'Paid' || ord.payment_status === 'Paid' ? 'active' : 'inactive'}`}>
                                {ord.paymentStatus || ord.payment_status || 'Paid'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>

            <div className="admin-modal-actions px-4 pb-4">
              <button
                type="button"
                className="btn-modal-cancel w-100"
                onClick={() => setSelectedUser(null)}
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
