import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import RazorpayModal from './RazorpayModal.jsx';
import { formatCurrency } from '../utils/formatters.js';
import './CartOverlay.css';

export default function CartOverlay() {
  const { cartItems, removeFromCart, updateQuantity, cartTotal, parsePrice } = useCart();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const freeShippingThreshold = 900;
  const remainingForFreeShipping = freeShippingThreshold - cartTotal;
  const progressPercent = Math.min((cartTotal / freeShippingThreshold) * 100, 100);

  const handleCheckoutClick = () => {
    document.body.classList.remove('cart-canvas-open');
    setIsCheckoutOpen(true);
  };

  return (
    <>
      <div className="sidebar-cart-overlay" id="cart-overlay-bg" onClick={() => document.body.classList.remove('cart-canvas-open')}></div>
      <div id="cart-drawer" className="sidebar-cart">
        <div className="sidebar-cart__header">
          <div className="cart-title-wrapper">
            <span className="cart-title">MY CART</span>
            <span className="cart-count badge badge-dark">{cartItems.length} items</span>
          </div>
          <button 
            className="cart-close-btn" 
            onClick={() => document.body.classList.remove('cart-canvas-open')}
            aria-label="Close"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="sidebar-cart__content">
          {cartItems.length === 0 ? (
            <div className="cart-empty text-center">
              <div className="cart-empty-icon">
                <i className="fa-solid fa-bag-shopping"></i>
                <div className="sleeping-z">Z</div>
                <div className="sleeping-z z2">z</div>
                <div className="sleeping-z z3">z</div>
              </div>
              <p>Your cart is currently empty.</p>
              
              <div className="cart-quick-links mt-4">
                <Link to="/collections/mouse" className="btn-quick-link" onClick={() => document.body.classList.remove('cart-canvas-open')}>Gaming Mouse</Link>
                <Link to="/collections/keyboards" className="btn-quick-link" onClick={() => document.body.classList.remove('cart-canvas-open')}>Keyboards</Link>
                <Link to="/collections/headphones" className="btn-quick-link" onClick={() => document.body.classList.remove('cart-canvas-open')}>Headphones</Link>
                <Link to="/collections/controllers" className="btn-quick-link" onClick={() => document.body.classList.remove('cart-canvas-open')}>Controllers</Link>
              </div>
            </div>
          ) : (
            <>
              <div className="cart-items">
                {cartItems.map((item) => {
                  const itemPrice = parsePrice(item.price);
                  return (
                    <div key={item.id} className="cart-item">
                      <div className="cart-item-img">
                        <img src={item.image} alt={item.name || item.title} />
                      </div>
                      <div className="cart-item-info">
                        <div className="cart-item-name">{item.name || item.title}</div>
                        <div className="cart-item-price">{formatCurrency(itemPrice)}</div>
                        <div className="cart-item-actions">
                          <div className="qty-selector">
                            <button 
                              className="qty-btn"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            >
                              -
                            </button>
                            <span className="qty-val">{item.quantity}</span>
                            <button 
                              className="qty-btn"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            >
                              +
                            </button>
                          </div>
                          <button 
                            className="remove-btn"
                            onClick={() => removeFromCart(item.id)}
                            aria-label="Remove item"
                          >
                            <i className="fa-regular fa-trash-can"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="cart-footer">
                <div className="cart-total-wrapper">
                  <span className="cart-total-label">TOTAL</span>
                  <span className="cart-total-value">{formatCurrency(cartTotal)}</span>
                </div>
                
                <div className="shipping-tracker">
                  <div className="shipping-text">
                    Spend {formatCurrency(Math.max(remainingForFreeShipping, 0))} for free shipping
                  </div>
                  <div className="progress-bar-container">
                    <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }}></div>
                    <div className="progress-truck" style={{ left: `calc(${progressPercent}% - 12px)` }}>
                      <i className="fa-solid fa-truck-fast"></i>
                    </div>
                  </div>
                </div>

                <div className="cart-checkout-actions">
                  <Link to="/cart" className="btn btn-view-cart" onClick={() => document.body.classList.remove('cart-canvas-open')}>VIEW CART</Link>
                  <button className="btn btn-checkout" onClick={handleCheckoutClick}>
                    <i className="fa-solid fa-lock" style={{ marginRight: '6px' }}></i>
                    CHECK OUT
                  </button>
                </div>
                
                <div className="cart-terms mt-3">
                  <label className="d-flex align-items-center">
                    <input type="checkbox" className="mr-2" defaultChecked />
                    <span>I agree with the <strong>Terms & conditions</strong></span>
                  </label>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Razorpay checkout modal from Cart Drawer */}
      <RazorpayModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        totalAmount={cartTotal}
      />
    </>
  );
}
