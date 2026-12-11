import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header.jsx';
import MobileNav from '../components/MobileNav.jsx';
import MobileBottomNav from '../components/MobileBottomNav.jsx';
import Footer from '../components/Footer.jsx';
import { useAdmin } from '../admin/AdminContext.jsx';
import { formatCurrency } from '../utils/formatters.js';
import api from '../services/api.js';
import './MyOrdersPage.css';

export default function MyOrdersPage() {
  const navigate = useNavigate();
  const { currentUser, orders: contextOrders } = useAdmin();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Check login status
  const isLoggedIn = Boolean(currentUser);

  useEffect(() => {
    let isMounted = true;

    async function fetchOrders() {
      setLoading(true);
      try {
        if (currentUser) {
          const res = await api.orders.getMyOrders();
          if (isMounted && res.success && Array.isArray(res.data)) {
            setOrders(res.data);
            setLoading(false);
            return;
          }
        }

        // Fallback: match by current user's email if available
        if (currentUser?.email && contextOrders?.length) {
          const matched = contextOrders.filter(
            o => o.email?.toLowerCase() === currentUser.email.toLowerCase() ||
                 o.customer_email?.toLowerCase() === currentUser.email.toLowerCase()
          );
          if (isMounted) {
            setOrders(matched);
            setLoading(false);
            return;
          }
        }

        if (isMounted) {
          setOrders([]);
          setLoading(false);
        }
      } catch (err) {
        console.warn('[fetchMyOrders fallback]', err.message);
        // Fallback to locally stored or context orders
        if (isMounted) {
          if (currentUser?.email && contextOrders?.length) {
            const matched = contextOrders.filter(
              o => o.email?.toLowerCase() === currentUser.email.toLowerCase()
            );
            setOrders(matched);
          } else {
            setOrders([]);
          }
          setLoading(false);
        }
      }
    }

    fetchOrders();

    return () => {
      isMounted = false;
    };
  }, [currentUser, contextOrders]);

  // Filter orders
  const filteredOrders = orders.filter(order => {
    const status = order.order_status || order.orderStatus || 'Processing';
    if (activeFilter === 'All') return true;
    return status.toLowerCase() === activeFilter.toLowerCase();
  });

  const getStatusColor = (status = '') => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'status-delivered';
      case 'shipped':
        return 'status-shipped';
      case 'processing':
        return 'status-processing';
      case 'cancelled':
        return 'status-cancelled';
      default:
        return 'status-pending';
    }
  };

  return (
    <>
      <div
        id="shopify-section-sections--header"
        className="shopify-section shopify-section-group-header-group"
      >
        <Header />
        <MobileNav />
      </div>
      <MobileBottomNav />

      <main className="myorders-main">
        {/* Banner Section */}
        <div className="myorders-header-banner">
          <div className="myorders-banner-glow"></div>
          <h1 className="myorders-page-title">MY ORDERS &amp; PURCHASES</h1>
          <div className="myorders-breadcrumb">
            <Link to="/">Home</Link>
            <span className="separator">•</span>
            <span>Customer Account</span>
            <span className="separator">•</span>
            <span className="active">My Orders</span>
          </div>
        </div>

        <div className="myorders-container">
          {/* User Status Bar */}
          <div className="myorders-user-strip">
            <div className="user-strip-info">
              <div className="user-strip-avatar">
                <i className="fa-solid fa-shield-halved"></i>
              </div>
              <div>
                <h3 className="user-strip-name">
                  {currentUser ? currentUser.name : 'Guest Customer'}
                </h3>
                <p className="user-strip-email">
                  {currentUser ? currentUser.email : 'Log in to sync purchase history across devices'}
                </p>
              </div>
            </div>

            <div className="user-strip-actions">
              {!isLoggedIn ? (
                <button
                  type="button"
                  className="btn-myorders-login"
                  onClick={() => navigate('/login')}
                >
                  <i className="fa-solid fa-right-to-bracket"></i> Log In
                </button>
              ) : (
                <span className="badge-logged-in">
                  <span className="pulse-dot"></span> Account Verified
                </span>
              )}
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="myorders-filter-bar">
            {['All', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(tab => (
              <button
                key={tab}
                type="button"
                className={`filter-pill ${activeFilter === tab ? 'active' : ''}`}
                onClick={() => setActiveFilter(tab)}
              >
                {tab}
                {tab === 'All' && ` (${orders.length})`}
              </button>
            ))}
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="myorders-loading">
              <div className="myorders-spinner"></div>
              <p>Fetching your orders from Gearnix servers...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            /* Empty State */
            <div className="myorders-empty-state">
              <div className="empty-icon-wrap">
                <i className="fa-solid fa-box-open"></i>
              </div>
              <h2>No Orders Found</h2>
              <p>
                {activeFilter === 'All'
                  ? "You haven't placed any gaming orders yet. Grab the ultimate battle station gear today!"
                  : `You don't have any orders with status "${activeFilter}".`}
              </p>
              <Link to="/collections/all" className="btn-explore-gear">
                <i className="fa-solid fa-gamepad"></i> Explore Gaming Catalog
              </Link>
            </div>
          ) : (
            /* Orders List */
            <div className="myorders-list">
              {filteredOrders.map(order => {
                const status = order.order_status || order.orderStatus || 'Processing';
                const paymentStatus = order.payment_status || order.paymentStatus || 'Paid';
                const paymentMethod = order.payment_method || order.paymentMethod || 'Razorpay';
                const orderNum = order.order_number || order.orderNumber || order.id;
                const dateStr = order.created_at
                  ? new Date(order.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })
                  : 'Recent';

                const items = order.items || [];

                return (
                  <article key={order.id} className="order-card">
                    {/* Header: Order ID + Status */}
                    <div className="order-card-header">
                      <div className="order-id-group">
                        <span className="order-label">ORDER</span>
                        <span className="order-number font-mono">#{orderNum}</span>
                        <span className="order-date">Placed on {dateStr}</span>
                      </div>

                      <div className="order-status-group">
                        <span className={`order-status-badge ${getStatusColor(status)}`}>
                          <i className="fa-solid fa-circle-dot"></i> {status}
                        </span>
                        <span className={`payment-status-badge ${paymentStatus.toLowerCase() === 'paid' ? 'paid' : 'pending'}`}>
                          {paymentStatus.toLowerCase() === 'paid' ? (
                            <><i className="fa-solid fa-check"></i> Paid</>
                          ) : (
                            <><i className="fa-solid fa-clock"></i> {paymentStatus}</>
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Razorpay Gateway Pill */}
                    <div className="order-gateway-info">
                      <div className="gateway-badge">
                        <i className="fa-solid fa-bolt text-brand"></i>
                        <span>{paymentMethod}</span>
                      </div>
                      {order.razorpay_payment_id && (
                        <div className="gateway-meta font-mono">
                          Payment ID: <span>{order.razorpay_payment_id}</span>
                        </div>
                      )}
                      {order.razorpay_order_id && (
                        <div className="gateway-meta font-mono">
                          Razorpay Order: <span>{order.razorpay_order_id}</span>
                        </div>
                      )}
                    </div>

                    {/* Order Items */}
                    <div className="order-card-items">
                      {items.length === 0 ? (
                        <p className="order-no-items">Item details recorded with order.</p>
                      ) : (
                        items.map((it, idx) => (
                          <div key={idx} className="order-item-row">
                            <img
                              src={it.image || it.item_image || '/images/6_ffe55de6-1256-45b9-bca0-00f85957e64d_540x.webp'}
                              alt={it.title || it.item_title}
                              className="order-item-thumb"
                            />
                            <div className="order-item-details">
                              <h4 className="order-item-title">{it.title || it.item_title}</h4>
                              <p className="order-item-qty">
                                Qty: {it.quantity || it.qty || 1} &times; {formatCurrency(parseFloat(it.price || it.item_price || 0))}
                              </p>
                            </div>
                            <div className="order-item-price font-mono">
                              {formatCurrency((it.quantity || it.qty || 1) * parseFloat(it.price || it.item_price || 0))}
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Footer: Summary & Actions */}
                    <div className="order-card-footer">
                      <div className="order-shipping-summary">
                        <i className="fa-solid fa-location-dot"></i>
                        <span className="shipping-text">
                          <strong>Shipping to:</strong> {order.shipping_address || order.shippingAddress || 'Customer Address'}
                        </span>
                      </div>

                      <div className="order-total-block">
                        <span className="order-total-label">Total Amount:</span>
                        <span className="order-total-value font-mono">{formatCurrency(parseFloat(order.total || 0))}</span>
                      </div>
                    </div>

                    <div className="order-card-actions">
                      <button
                        type="button"
                        className="btn-order-action secondary"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <i className="fa-solid fa-receipt"></i> View Invoice
                      </button>
                      <Link
                        to="/collections/all"
                        className="btn-order-action primary"
                      >
                        <i className="fa-solid fa-rotate-right"></i> Buy Again
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Invoice Modal */}
        {selectedOrder && (
          <div className="invoice-modal-overlay" onClick={() => setSelectedOrder(null)}>
            <div className="invoice-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="invoice-modal-header">
                <div className="invoice-title-wrap">
                  <i className="fa-solid fa-gamepad invoice-logo-icon"></i>
                  <div>
                    <h3 className="invoice-modal-title">GEARNIX OFFICIAL INVOICE</h3>
                    <p className="invoice-sub font-mono">Order #{selectedOrder.order_number || selectedOrder.id}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="invoice-close-btn"
                  onClick={() => setSelectedOrder(null)}
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>

              <div className="invoice-modal-body">
                <div className="invoice-grid">
                  <div>
                    <p className="meta-label">Billed To:</p>
                    <p className="meta-val font-bold">{selectedOrder.customer_name || selectedOrder.customer}</p>
                    <p className="meta-val">{selectedOrder.customer_email || selectedOrder.email}</p>
                    <p className="meta-val">{selectedOrder.customer_phone || selectedOrder.phone}</p>
                    <p className="meta-val">{selectedOrder.shipping_address || selectedOrder.shippingAddress}</p>
                  </div>
                  <div>
                    <p className="meta-label">Payment Information:</p>
                    <p className="meta-val">Gateway: <strong className="text-brand">Razorpay Secure</strong></p>
                    <p className="meta-val">Status: <strong className="text-green">{selectedOrder.payment_status || 'Paid'}</strong></p>
                    {selectedOrder.razorpay_payment_id && (
                      <p className="meta-val font-mono">Payment ID: {selectedOrder.razorpay_payment_id}</p>
                    )}
                    {selectedOrder.razorpay_order_id && (
                      <p className="meta-val font-mono">Rzp Order ID: {selectedOrder.razorpay_order_id}</p>
                    )}
                  </div>
                </div>

                <div className="invoice-items-table-wrap">
                  <table className="invoice-items-table">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Qty</th>
                        <th>Unit Price</th>
                        <th className="text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(selectedOrder.items || []).map((it, idx) => (
                        <tr key={idx}>
                          <td>{it.title || it.item_title}</td>
                          <td>{it.quantity || it.qty || 1}</td>
                          <td>{formatCurrency(parseFloat(it.price || it.item_price || 0))}</td>
                          <td className="text-right font-mono">
                            {formatCurrency((it.quantity || it.qty || 1) * parseFloat(it.price || it.item_price || 0))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="invoice-total-row">
                  <span>Grand Total Paid:</span>
                  <span className="grand-total font-mono">{formatCurrency(parseFloat(selectedOrder.total || 0))}</span>
                </div>
              </div>

              <div className="invoice-modal-footer">
                <button
                  type="button"
                  className="btn-print-invoice"
                  onClick={() => window.print()}
                >
                  <i className="fa-solid fa-print"></i> Print Invoice
                </button>
                <button
                  type="button"
                  className="btn-close-invoice"
                  onClick={() => setSelectedOrder(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
