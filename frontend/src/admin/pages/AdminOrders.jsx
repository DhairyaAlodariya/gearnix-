import { useState, useMemo } from 'react';
import { useAdmin } from '../AdminContext.jsx';
import api from '../../services/api.js';
import './AdminOrders.css';

export default function AdminOrders() {
  const { orders, updateOrderStatus, hasPermission, adminUser } = useAdmin();

  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchStatus = statusFilter === 'All' || o.orderStatus === statusFilter;
      const q = searchQuery.toLowerCase();
      const matchSearch = (o.id || '').toLowerCase().includes(q) ||
                          (o.customer || '').toLowerCase().includes(q) ||
                          (o.email || '').toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [orders, statusFilter, searchQuery]);

  const handleStatusChange = (orderId, newStatus) => {
    updateOrderStatus(orderId, newStatus);
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder(prev => ({ ...prev, orderStatus: newStatus }));
    }
  };

  const handleInspectOrder = async (o) => {
    setSelectedOrder(o);
    // If order has no detailed item breakdown, fetch from backend API
    if (!o.items || o.items.length === 0) {
      try {
        const res = await api.orders.getByIdAdmin(o.id);
        if (res.success && res.data) {
          setSelectedOrder(prev => ({
            ...prev,
            ...res.data,
            items: res.data.items || []
          }));
        }
      } catch (err) {
        console.warn('[handleInspectOrder API error]', err.message);
      }
    }
  };

  if (!hasPermission('orders', 'view')) {
    return (
      <div className="admin-access-denied dash-card text-center py-5 my-4">
        <i className="fa-solid fa-shield-halved fa-3x text-warning mb-3"></i>
        <h2>Access Restricted</h2>
        <p className="text-muted">
          Your sub-admin account role (<strong>{adminUser?.role}</strong>) does not have permission to view or manage Orders & Payments.
        </p>
      </div>
    );
  }

  return (
    <div className="admin-orders-page">
      {/* Top Header */}
      <div className="page-top-header">
        <div>
          <h1 className="page-top-title">ORDERS & PAYMENTS</h1>
          <p className="page-top-sub">Track customer shipments, manage Razorpay payments, and dispatch fulfillment</p>
        </div>
        <div className="orders-summary-badges">
          <span className="summary-chip total">Total: {orders.length}</span>
          <span className="summary-chip paid">Paid: {orders.filter(o => o.paymentStatus === 'Paid').length}</span>
          <span className="summary-chip pending">Pending: {orders.filter(o => o.orderStatus === 'Processing' || o.orderStatus === 'Pending').length}</span>
        </div>
      </div>

      {/* Filter Card */}
      <div className="dash-card filter-card">
        <div className="filters-row">
          <div className="search-filter-box">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input
              type="text"
              placeholder="Search by Order ID, customer, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="status-tabs-group">
            {['All', 'Processing', 'Shipped', 'Delivered', 'Pending'].map(s => (
              <button
                key={s}
                className={`status-tab-btn ${statusFilter === s ? 'active' : ''}`}
                onClick={() => setStatusFilter(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="dash-card orders-table-card">
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ORDER ID</th>
                <th>CUSTOMER</th>
                <th>DATE & TIME</th>
                <th>TOTAL</th>
                <th>PAYMENT METHOD</th>
                <th>PAYMENT</th>
                <th>FULFILLMENT STATUS</th>
                <th className="text-end">DETAILS</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map(o => (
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
                  <td>{o.date}</td>
                  <td>
                    <strong className="order-price">₹{(parseFloat(o.total) || 0).toFixed(2)}</strong>
                  </td>
                  <td>
                    <span className="payment-method-tag">
                      <i className={(o.paymentMethod || '').includes('Razorpay') ? "fa-solid fa-bolt text-info me-1" : "fa-solid fa-money-bill text-warning me-1"}></i>
                      {o.paymentMethod || 'Razorpay'}
                    </span>
                  </td>
                  <td>
                    <span className={`payment-pill ${o.paymentStatus === 'Paid' ? 'paid' : 'pending'}`}>
                      {o.paymentStatus}
                    </span>
                  </td>
                  <td>
                    <select
                      className={`status-select status-${(o.orderStatus || 'Processing').toLowerCase()}`}
                      value={o.orderStatus}
                      onChange={(e) => handleStatusChange(o.id, e.target.value)}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </td>
                  <td className="text-end">
                    <button
                      type="button"
                      className="btn-view-order"
                      onClick={() => handleInspectOrder(o)}
                    >
                      Inspect <i className="fa-solid fa-eye ms-1"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredOrders.length === 0 && (
          <div className="no-data-alert text-center py-5">
            <i className="fa-solid fa-inbox fa-2x mb-3 text-muted"></i>
            <p className="text-muted">No orders match the selected filter.</p>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-box modal-lg order-inspect-modal">
            <div className="admin-modal-header">
              <div className="d-flex align-items-center gap-2">
                <span className="modal-order-tag">{selectedOrder.id}</span>
                <span className="modal-date-tag">{selectedOrder.date}</span>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedOrder(null)}
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div className="order-modal-body">
              {/* Customer & Shipping Summary */}
              <div className="order-summary-grid">
                <div className="summary-block">
                  <div className="summary-block-title">
                    <i className="fa-solid fa-user me-2 text-info"></i> Customer Details
                  </div>
                  <div className="summary-block-content">
                    <strong>{selectedOrder.customer}</strong>
                    <span>{selectedOrder.email}</span>
                    <span>{selectedOrder.phone}</span>
                  </div>
                </div>

                <div className="summary-block">
                  <div className="summary-block-title">
                    <i className="fa-solid fa-location-dot me-2 text-danger"></i> Shipping Address
                  </div>
                  <div className="summary-block-content">
                    <p>{selectedOrder.shippingAddress}</p>
                  </div>
                </div>

                <div className="summary-block">
                  <div className="summary-block-title">
                    <i className="fa-solid fa-credit-card me-2 text-success"></i> Payment & Status
                  </div>
                  <div className="summary-block-content">
                    <span>Gateway: <strong>{selectedOrder.paymentMethod}</strong></span>
                    <span>Payment: <strong className={selectedOrder.paymentStatus === 'Paid' ? 'text-success' : 'text-warning'}>{selectedOrder.paymentStatus}</strong></span>
                    <div className="mt-2">
                      <label className="me-2 text-muted" style={{ fontSize: '12px' }}>Fulfillment:</label>
                      <select
                        className={`status-select status-${selectedOrder.orderStatus.toLowerCase()}`}
                        value={selectedOrder.orderStatus}
                        onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Items List */}
              <div className="order-items-table-wrap">
                <h4 className="items-title">Purchased Items ({selectedOrder.items?.length || selectedOrder.itemsCount})</h4>
                <div className="items-list">
                  {selectedOrder.items && selectedOrder.items.length > 0 ? (
                    selectedOrder.items.map((it, idx) => {
                      const itPrice = parseFloat(it.price || it.item_price || 0);
                      const itQty = parseInt(it.quantity || it.qty || 1, 10);
                      return (
                        <div key={idx} className="item-row">
                          <img
                            src={it.image || it.item_image || '/images/6_ffe55de6-1256-45b9-bca0-00f85957e64d_540x.webp'}
                            alt={it.title || it.item_title}
                            className="item-img"
                          />
                          <div className="item-info">
                            <div className="item-title">{it.title || it.item_title}</div>
                            <div className="item-price-qty">₹{itPrice.toFixed(2)} × {itQty} unit(s)</div>
                          </div>
                          <div className="item-total">
                            ₹{(itPrice * itQty).toFixed(2)}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-muted py-2" style={{ fontSize: '13px' }}>
                      Detailed item breakdown recorded with order #{selectedOrder.id}.
                    </p>
                  )}
                </div>

                <div className="order-final-tally">
                  <div className="tally-line">
                    <span>Subtotal:</span>
                    <span>₹{(parseFloat(selectedOrder.total) || 0).toFixed(2)}</span>
                  </div>
                  <div className="tally-line">
                    <span>Shipping:</span>
                    <span className="text-success">Free Delivery (₹0.00)</span>
                  </div>
                  <div className="tally-line total">
                    <span>Total Paid:</span>
                    <span className="total-amount">₹{(parseFloat(selectedOrder.total) || 0).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="admin-modal-actions px-4 pb-4">
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setSelectedOrder(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn-modal-save"
                onClick={() => window.print()}
              >
                <i className="fa-solid fa-print me-2"></i> Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
