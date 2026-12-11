import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAdmin } from '../admin/AdminContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import api from '../services/api.js';
import { formatCurrency } from '../utils/formatters.js';
import './RazorpayModal.css';

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = resolve;
    script.onerror = () => reject(new Error('Unable to load the payment provider.'));
    document.head.appendChild(script);
  });
}

function collectPayment(options) {
  return new Promise((resolve, reject) => {
    const checkout = new window.Razorpay({
      ...options,
      handler: resolve,
      modal: { ondismiss: () => reject(new Error('Payment was cancelled.')) }
    });
    checkout.open();
  });
}

export default function RazorpayModal({
  isOpen,
  onClose,
  items = [],
  totalAmount = 0,
  onSuccess
}) {
  const { createOrder, currentUser } = useAdmin();
  const { clearCart } = useCart();

  const [customer, setCustomer] = useState({
    name: currentUser?.name || 'Gamer John',
    email: currentUser?.email || 'gamer@gearnix.com',
    phone: currentUser?.phone || '+91 98765 43210',
    address: 'Flat 402, Apex Cyber Heights, Sector 18',
    city: 'Mumbai',
    pincode: '400001'
  });

  const [paymentMethod, setPaymentMethod] = useState('upi'); // upi, card, netbanking, cod
  const [upiId, setUpiId] = useState('gamer@okhdfcbank');
  const [selectedUpiApp, setSelectedUpiApp] = useState('gpay');
  const [cardDetails, setCardDetails] = useState({
    number: '4111 2222 3333 4444',
    expiry: '08/29',
    cvv: '888',
    nameOnCard: 'Gamer John'
  });
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderCompleted, setOrderCompleted] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  if (!isOpen) return null;

  const handleInputChange = (e) => {
    if (errorMessage) setErrorMessage(null);
    setCustomer(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCardChange = (e) => {
    if (errorMessage) setErrorMessage(null);
    setCardDetails(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePay = async (e) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsProcessing(true);

    try {
      const paymentMethodLabel = 
        paymentMethod === 'upi' ? `Razorpay (UPI - ${selectedUpiApp.toUpperCase()})` :
        paymentMethod === 'card' ? 'Razorpay (Credit/Debit Card)' :
        paymentMethod === 'netbanking' ? `Razorpay (NetBanking - ${selectedBank})` : 'Cash on Delivery';

      const checkoutItems = items.map(it => ({
        id: it.id || it.product_id || it.title || it.name,
        quantity: it.quantity || it.qty || 1
      }));
      let paymentToken;
      let razorpayOrderId;
      let paymentId;

      if (!currentUser) {
        throw new Error('Please sign in before placing an order.');
      }

      if (paymentMethod !== 'cod') {
        const receiptId = `rcpt_${Date.now()}`;
        const rzpCreateRes = await api.orders.createRazorpayOrder(checkoutItems, receiptId);
        if (!rzpCreateRes.success || !rzpCreateRes.data?.id || !rzpCreateRes.data?.checkout_token) {
          throw new Error('Unable to start the payment.');
        }
        await loadRazorpayCheckout();
        const payment = await collectPayment({
          key: rzpCreateRes.data.key_id,
          amount: rzpCreateRes.data.amount,
          currency: rzpCreateRes.data.currency,
          name: 'Gearnix Esports',
          description: 'Gaming gear purchase',
          order_id: rzpCreateRes.data.id,
          prefill: { name: customer.name, email: customer.email, contact: customer.phone }
        });
        razorpayOrderId = payment.razorpay_order_id;
        paymentId = payment.razorpay_payment_id;
        const verification = await api.orders.verifyPayment(
          razorpayOrderId,
          paymentId,
          payment.razorpay_signature,
          rzpCreateRes.data.checkout_token
        );
        paymentToken = verification.data?.payment_token;
        if (!verification.success || !paymentToken) throw new Error('Payment verification failed.');
      }

      const orderData = {
        customer: customer.name,
        email: customer.email,
        phone: customer.phone,
        paymentMethod: paymentMethodLabel,
        paymentToken,
        shippingAddress: `${customer.address}, ${customer.city} - ${customer.pincode}`,
        items: items.map(it => ({
          id: it.id,
          title: it.title || it.name,
          price: typeof it.price === 'number' ? it.price : parseFloat(String(it.price).replace(/[^0-9.-]+/g, '')) || 0,
          qty: it.quantity || 1,
          image: it.image || it.img || '/images/6_ffe55de6-1256-45b9-bca0-00f85957e64d_540x.webp'
        }))
      };

      const newOrder = await createOrder(orderData);
      clearCart();
      setIsProcessing(false);
      setOrderCompleted({
        ...newOrder,
        items: orderData.items,
        itemsCount: orderData.items.length,
        paymentMethod: paymentMethodLabel,
        paymentStatus: newOrder.paymentStatus || (paymentMethod === 'cod' ? 'Pending' : 'Paid'),
        razorpayOrderId,
        paymentId
      });

      if (onSuccess) {
        onSuccess(newOrder);
      }
    } catch (err) {
      console.error('[Razorpay Checkout Error]', err);
      setIsProcessing(false);
      setErrorMessage(err.message || 'Payment initiation failed. Please verify your Razorpay credentials or select Cash on Delivery.');
    }
  };

  const handleClose = () => {
    setOrderCompleted(null);
    setIsProcessing(false);
    setErrorMessage(null);
    onClose();
  };

  return (
    <div className="rzp-modal-overlay" onClick={handleClose}>
      <div className="rzp-modal-container" onClick={(e) => e.stopPropagation()}>
        
        {/* If order is completed successfully */}
        {orderCompleted ? (
          <div className="rzp-success-view">
            <div className="rzp-success-icon-wrap">
              <i className="fa-solid fa-circle-check"></i>
            </div>
            <h2 className="rzp-success-title">
              {orderCompleted.paymentStatus === 'Paid' ? 'Payment Successful!' : 'Order Placed Successfully!'}
            </h2>
            <p className="rzp-success-sub">Thank you for your purchase from Gearnix Esports.</p>
            
            <div className="rzp-receipt-card">
              <div className="receipt-row">
                <span className="receipt-label">Order ID</span>
                <span className="receipt-val font-mono">{orderCompleted.id}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">Payment Method</span>
                <span className="receipt-val text-brand">{orderCompleted.paymentMethod}</span>
              </div>
              {orderCompleted.paymentId && (
                <div className="receipt-row">
                  <span className="receipt-label">Payment ID</span>
                  <span className="receipt-val font-mono">{orderCompleted.paymentId}</span>
                </div>
              )}
              <div className="receipt-row">
                <span className="receipt-label">
                  {orderCompleted.paymentStatus === 'Paid' ? 'Amount Paid' : 'Amount Due'}
                </span>
                <span className="receipt-val font-bold text-green">{formatCurrency(orderCompleted.total)}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">Deliver to</span>
                <span className="receipt-val">{orderCompleted.shippingAddress}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">Estimated Delivery</span>
                <span className="receipt-val">3 - 5 Business Days</span>
              </div>
            </div>

            <div className="rzp-receipt-items">
              <p className="items-heading">Ordered Items ({orderCompleted.itemsCount}):</p>
              {orderCompleted.items.map((it, idx) => (
                <div key={idx} className="receipt-item-line">
                  <img src={it.image} alt={it.title} className="receipt-item-thumb" />
                  <div className="receipt-item-info">
                    <span className="receipt-item-title">{it.title}</span>
                    <span className="receipt-item-meta">Qty: {it.qty} × {formatCurrency(it.price)}</span>
                  </div>
                  <span className="receipt-item-total">{formatCurrency(it.qty * it.price)}</span>
                </div>
              ))}
            </div>

            <div className="rzp-success-actions" style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <Link 
                to="/my-orders" 
                className="btn-rzp-continue"
                style={{ background: '#00f0ff', color: '#090d16', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}
                onClick={handleClose}
              >
                <i className="fa-solid fa-box" style={{ marginRight: '8px' }}></i> View My Orders
              </Link>
              <button 
                type="button" 
                className="btn-rzp-continue"
                style={{ background: '#1e293b', color: '#ffffff' }}
                onClick={handleClose}
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          /* Razorpay Checkout Main Flow */
          <div className="rzp-checkout-view">
            {/* Razorpay Brand Header */}
            <div className="rzp-header">
              <div className="rzp-header-left">
                <div className="rzp-badge">
                  <span className="rzp-dot"></span>
                  TEST MODE
                </div>
                <div className="rzp-brand-logo">
                  <i className="fa-solid fa-bolt rzp-bolt-icon"></i>
                  <span className="rzp-brand-title">Razorpay</span>
                  <span className="rzp-brand-sub">Trusted by 10M+ businesses</span>
                </div>
              </div>

              <div className="rzp-header-right">
                <div className="rzp-amount-box">
                  <span className="rzp-pay-label">Amount to Pay</span>
                  <span className="rzp-pay-value">{formatCurrency(totalAmount)}</span>
                </div>
                <button className="rzp-btn-close" onClick={handleClose} aria-label="Close Razorpay">
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>
            </div>

            {/* Checkout Body: Shipping Details + Payment Method Selector */}
            <form onSubmit={handlePay} className="rzp-body">
              {errorMessage && (
                <div 
                  className="rzp-error-banner" 
                  style={{
                    background: 'rgba(239, 68, 68, 0.12)',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    color: '#fca5a5',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    marginBottom: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <i className="fa-solid fa-circle-exclamation" style={{ color: '#ef4444', fontSize: '16px', flexShrink: 0 }}></i>
                    <span>{errorMessage}</span>
                  </div>
                  {errorMessage.toLowerCase().includes('sign in') && (
                    <Link
                      to="/login"
                      style={{
                        background: '#00f0ff',
                        color: '#090d16',
                        fontWeight: 700,
                        padding: '4px 14px',
                        borderRadius: '6px',
                        textDecoration: 'none',
                        fontSize: '12px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                      onClick={handleClose}
                    >
                      <i className="fa-solid fa-right-to-bracket"></i> Sign In Now
                    </Link>
                  )}
                </div>
              )}

              {!currentUser && (
                <div
                  className="rzp-guest-alert"
                  style={{
                    background: 'rgba(56, 189, 248, 0.08)',
                    border: '1px solid rgba(56, 189, 248, 0.25)',
                    color: '#e2e8f0',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    marginBottom: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <i className="fa-solid fa-shield-halved" style={{ color: '#38bdf8' }}></i>
                    <span>Please sign in or create an account to complete your checkout.</span>
                  </div>
                  <Link
                    to="/login"
                    style={{
                      background: 'rgba(56, 189, 248, 0.2)',
                      border: '1px solid #38bdf8',
                      color: '#38bdf8',
                      padding: '4px 12px',
                      borderRadius: '6px',
                      textDecoration: 'none',
                      fontWeight: 600,
                      fontSize: '12px'
                    }}
                    onClick={handleClose}
                  >
                    Login / Register
                  </Link>
                </div>
              )}
              <div className="rzp-columns">
                {/* Left: Customer & Delivery Info */}
                <div className="rzp-col-delivery">
                  <h3 className="rzp-section-heading">
                    <i className="fa-solid fa-location-dot"></i> Delivery Details
                  </h3>
                  
                  <div className="rzp-field-group">
                    <div className="rzp-field">
                      <label>Full Name *</label>
                      <input 
                        type="text" 
                        name="name" 
                        value={customer.name} 
                        onChange={handleInputChange} 
                        required 
                        placeholder="Alex Vance"
                      />
                    </div>
                    <div className="rzp-field">
                      <label>Email Address *</label>
                      <input 
                        type="email" 
                        name="email" 
                        value={customer.email} 
                        onChange={handleInputChange} 
                        required 
                        placeholder="alex@example.com"
                      />
                    </div>
                  </div>

                  <div className="rzp-field-group">
                    <div className="rzp-field">
                      <label>Phone Number *</label>
                      <input 
                        type="tel" 
                        name="phone" 
                        value={customer.phone} 
                        onChange={handleInputChange} 
                        required 
                        placeholder="+91 98765 43210"
                      />
                    </div>
                    <div className="rzp-field">
                      <label>Postal Code / Pincode *</label>
                      <input 
                        type="text" 
                        name="pincode" 
                        value={customer.pincode} 
                        onChange={handleInputChange} 
                        required 
                        placeholder="400001"
                      />
                    </div>
                  </div>

                  <div className="rzp-field">
                    <label>Street Address *</label>
                    <input 
                      type="text" 
                      name="address" 
                      value={customer.address} 
                      onChange={handleInputChange} 
                      required 
                      placeholder="Apartment, Studio, or Floor"
                    />
                  </div>

                  <div className="rzp-field">
                    <label>City *</label>
                    <input 
                      type="text" 
                      name="city" 
                      value={customer.city} 
                      onChange={handleInputChange} 
                      required 
                      placeholder="Mumbai / New York"
                    />
                  </div>

                  {/* Order Preview pill */}
                  <div className="rzp-order-preview-chip">
                    <span>Items in Order: <strong>{items.reduce((s, it) => s + (it.quantity || 1), 0)}</strong></span>
                    <span>Free Shipping: <strong>Included</strong></span>
                  </div>
                </div>

                {/* Right: Payment Method Options */}
                <div className="rzp-col-payment">
                  <h3 className="rzp-section-heading">
                    <i className="fa-solid fa-shield-halved"></i> Payment Method
                  </h3>

                  <div className="rzp-method-tabs">
                    <button
                      type="button"
                      className={`rzp-tab-btn ${paymentMethod === 'upi' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('upi')}
                    >
                      <i className="fa-solid fa-mobile-screen"></i>
                      <span>UPI / QR</span>
                    </button>
                    <button
                      type="button"
                      className={`rzp-tab-btn ${paymentMethod === 'card' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('card')}
                    >
                      <i className="fa-regular fa-credit-card"></i>
                      <span>Cards</span>
                    </button>
                    <button
                      type="button"
                      className={`rzp-tab-btn ${paymentMethod === 'netbanking' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('netbanking')}
                    >
                      <i className="fa-solid fa-building-columns"></i>
                      <span>Netbanking</span>
                    </button>
                    <button
                      type="button"
                      className={`rzp-tab-btn ${paymentMethod === 'cod' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('cod')}
                    >
                      <i className="fa-solid fa-truck"></i>
                      <span>COD</span>
                    </button>
                  </div>

                  {/* UPI Details Tab */}
                  {paymentMethod === 'upi' && (
                    <div className="rzp-method-content">
                      <p className="rzp-tab-desc">Fast, instant checkout with zero extra fees</p>
                      
                      <div className="rzp-upi-apps">
                        {[
                          { id: 'gpay', name: 'Google Pay', icon: 'fa-brands fa-google-pay' },
                          { id: 'phonepe', name: 'PhonePe', icon: 'fa-solid fa-wallet' },
                          { id: 'paytm', name: 'Paytm UPI', icon: 'fa-solid fa-qrcode' },
                          { id: 'bhim', name: 'BHIM UPI', icon: 'fa-solid fa-building-columns' }
                        ].map(app => (
                          <button
                            type="button"
                            key={app.id}
                            className={`rzp-app-pill ${selectedUpiApp === app.id ? 'active' : ''}`}
                            onClick={() => setSelectedUpiApp(app.id)}
                          >
                            <i className={app.icon}></i>
                            <span>{app.name}</span>
                          </button>
                        ))}
                      </div>

                      <div className="rzp-field mt-3">
                        <label>Enter Virtual Payment Address (VPA)</label>
                        <input 
                          type="text" 
                          value={upiId} 
                          onChange={(e) => setUpiId(e.target.value)} 
                          placeholder="username@bank"
                        />
                      </div>
                    </div>
                  )}

                  {/* Card Details Tab */}
                  {paymentMethod === 'card' && (
                    <div className="rzp-method-content">
                      <div className="rzp-field">
                        <label>Card Number</label>
                        <input 
                          type="text" 
                          name="number" 
                          value={cardDetails.number} 
                          onChange={handleCardChange}
                          placeholder="4111 2222 3333 4444"
                          maxLength="19"
                        />
                      </div>

                      <div className="rzp-field-group">
                        <div className="rzp-field">
                          <label>Expiry (MM/YY)</label>
                          <input 
                            type="text" 
                            name="expiry" 
                            value={cardDetails.expiry} 
                            onChange={handleCardChange}
                            placeholder="12/28"
                            maxLength="5"
                          />
                        </div>
                        <div className="rzp-field">
                          <label>CVV / CVC</label>
                          <input 
                            type="password" 
                            name="cvv" 
                            value={cardDetails.cvv} 
                            onChange={handleCardChange}
                            placeholder="•••"
                            maxLength="4"
                          />
                        </div>
                      </div>

                      <div className="rzp-field">
                        <label>Cardholder Name</label>
                        <input 
                          type="text" 
                          name="nameOnCard" 
                          value={cardDetails.nameOnCard} 
                          onChange={handleCardChange}
                          placeholder="John Doe"
                        />
                      </div>
                    </div>
                  )}

                  {/* NetBanking Tab */}
                  {paymentMethod === 'netbanking' && (
                    <div className="rzp-method-content">
                      <p className="rzp-tab-desc">Choose from popular Indian banks</p>
                      <div className="rzp-bank-list">
                        {['HDFC Bank', 'State Bank of India', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra', 'Punjab National Bank'].map(bank => (
                          <label key={bank} className={`rzp-bank-option ${selectedBank === bank ? 'active' : ''}`}>
                            <input 
                              type="radio" 
                              name="bank" 
                              checked={selectedBank === bank} 
                              onChange={() => setSelectedBank(bank)}
                            />
                            <span>{bank}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Cash on Delivery Tab */}
                  {paymentMethod === 'cod' && (
                    <div className="rzp-method-content cod-notice">
                      <i className="fa-solid fa-circle-info"></i>
                      <p>Pay cash when your gaming hardware is delivered at your doorstep. Order status will be set to Pending.</p>
                    </div>
                  )}

                  {/* Pay button */}
                  <div className="rzp-footer-action">
                    <button 
                      type="submit" 
                      className="rzp-btn-pay" 
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <>
                          <span className="rzp-spinner"></span>
                          <span>Processing Razorpay Payment...</span>
                        </>
                      ) : (
                        <>
                          <i className="fa-solid fa-lock"></i>
                          <span>Pay {formatCurrency(totalAmount)} Securely</span>
                        </>
                      )}
                    </button>
                    
                    <div className="rzp-secure-disclaimer">
                      <i className="fa-solid fa-shield-check"></i>
                      <span>256-Bit SSL Encrypted &bull; Razorpay Certified PCI-DSS</span>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
