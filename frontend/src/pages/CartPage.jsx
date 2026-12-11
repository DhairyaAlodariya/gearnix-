import { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import MobileNav from '../components/MobileNav.jsx';
import MobileBottomNav from '../components/MobileBottomNav.jsx';
import Footer from '../components/Footer.jsx';
import { useCart } from '../context/CartContext.jsx';
import CartRecommendations from '../components/CartRecommendations.jsx';
import RazorpayModal from '../components/RazorpayModal.jsx';
import { formatCurrency } from '../utils/formatters.js';
import './CartPage.css';

export default function CartPage() {
  const { cartItems, removeFromCart, updateQuantity, cartTotal, parsePrice } = useCart();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const freeShippingThreshold = 900;
  const remainingForFreeShipping = freeShippingThreshold - cartTotal;
  const progressPercent = Math.min((cartTotal / freeShippingThreshold) * 100, 100);

  return (
    <>
      <div id="shopify-section-sections--15840383205583__header" className="shopify-section shopify-section-group-header-group">
        <Header />
        <MobileNav />
      </div>
      <MobileBottomNav />

      <main className="cart-page-main">
        <div className="cart-page-header text-center">
          <h1 className="cart-title">YOUR SHOPPING CART</h1>
          <div className="cart-breadcrumb">
            <Link to="/">Home</Link>
            <span className="separator">•</span>
            <span>Your Shopping Cart</span>
          </div>
        </div>

        <div className="cart-page-container container-fluid">
          {cartItems.length === 0 ? (
            <div className="cart-empty-message text-center" style={{ padding: '60px 0' }}>
              <h2>Your cart is currently empty.</h2>
              <Link to="/" className="btn mt-4">Continue Shopping</Link>
            </div>
          ) : (
            <div className="cart-layout">
              <div className="cart-items-section">
                <div className="cart-table-header">
                  <div className="th-product">PRODUCT</div>
                  <div className="th-price">PRICE</div>
                  <div className="th-qty">QTY</div>
                  <div className="th-total">TOTAL</div>
                </div>

                <div className="cart-items-list">
                  {cartItems.map((item) => {
                    const itemPrice = parsePrice(item.price);
                    return (
                      <div key={item.id} className="cart-item-row">
                        <div className="td-product">
                          <button 
                            className="cart-remove-btn" 
                            onClick={() => removeFromCart(item.id)}
                            aria-label="Remove item"
                          >
                            <i className="fa-regular fa-trash-can"></i>
                          </button>
                          <img src={item.image} alt={item.name || item.title} className="cart-item-image" />
                          <div className="cart-item-details">
                            <h3 className="cart-item-title">{item.name || item.title}</h3>
                          </div>
                        </div>

                        <div className="td-price">{formatCurrency(itemPrice)}</div>

                        <div className="td-qty">
                          <div className="cart-qty-selector">
                            <button 
                              className="qty-btn"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            >
                              <i className="fa-solid fa-minus"></i>
                            </button>
                            <span className="qty-value">{item.quantity}</span>
                            <button 
                              className="qty-btn"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            >
                              <i className="fa-solid fa-plus"></i>
                            </button>
                          </div>
                        </div>

                        <div className="td-total">
                          {formatCurrency(itemPrice * item.quantity)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="cart-summary-section">
                <div className="cart-summary-card">
                  <h2 className="summary-title">Order Summary</h2>

                  <div className="summary-row total-row">
                    <span>Total</span>
                    <span className="total-amount">{formatCurrency(cartTotal)}</span>
                  </div>

                  <p className="taxes-note">Taxes and shipping calculated at checkout</p>

                  <div className="free-shipping-card">
                    {remainingForFreeShipping > 0 ? (
                      <div className="shipping-message">
                        Spend <span className="highlight">{formatCurrency(remainingForFreeShipping)}</span> more to reach <span className="bold">FREE SHIPPING!</span>
                      </div>
                    ) : (
                      <div className="shipping-message success">
                        Congratulations! You've got free shipping!
                      </div>
                    )}
                    <div className="progress-bar-container">
                      <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }}></div>
                      <div className="progress-truck" style={{ left: `calc(${progressPercent}% - 12px)` }}>
                        <i className="fa-solid fa-truck-fast"></i>
                      </div>
                    </div>
                    <div className="shipping-note">Free shipping for any orders above ₹900.00</div>
                  </div>

                  <div className="cart-actions">
                    <button 
                      className="btn proceed-btn"
                      onClick={() => setIsCheckoutOpen(true)}
                    >
                      <i className="fa-solid fa-lock" style={{ marginRight: '8px' }}></i>
                      Proceed To Checkout
                    </button>
                    <Link to="/" className="btn continue-btn">Continue Shopping</Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <CartRecommendations />
      </main>

      {/* Razorpay Checkout Modal */}
      <RazorpayModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        totalAmount={cartTotal}
      />

      <Footer />
    </>
  );
}
