import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import RazorpayModal from './RazorpayModal.jsx';
import { formatCurrency } from '../utils/formatters.js';
import './QuickViewModal.css';

export default function QuickViewModal({ product, onClose }) {
  const { addToCart, parsePrice } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [isRazorpayOpen, setIsRazorpayOpen] = useState(false);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!product) return null;

  const title = product.name || product.title;
  const productId = product.id || encodeURIComponent(title);
  const productPath = product.catalogBacked ? `/product/${productId}` : '/collections/all';
  const isAvailable = Boolean(product.catalogBacked && product.stock > 0);
  const numPrice = parsePrice(product.price);

  const handleAddToCart = () => {
    if (!isAvailable) return;
    addToCart({
      id: productId,
      title: title,
      name: title,
      price: numPrice,
      image: product.image
    }, quantity);
    document.body.classList.add('cart-canvas-open');
    onClose();
  };

  const handleBuyNow = () => {
    if (!isAvailable) return;
    setIsRazorpayOpen(true);
  };

  return (
    <>
      <div className="qv-overlay" onClick={onClose}>
        <div className="qv-modal" onClick={(e) => e.stopPropagation()}>
          <button className="qv-close" onClick={onClose} aria-label="Close Quick View">
            <i className="fa-solid fa-xmark" />
          </button>

          <div className="qv-content">
            {/* Left: Image */}
            <div className="qv-image-col">
              <img 
                src={product.image} 
                alt={title} 
                onError={(e) => {
                  e.target.src = '/images/6_ffe55de6-1256-45b9-bca0-00f85957e64d_540x.webp';
                }} 
              />
            </div>

            {/* Right: Details */}
            <div className="qv-details-col">
              <h2 className="qv-title">
                <Link to={productPath} onClick={onClose}>
                  {title}
                </Link>
              </h2>
              
              <div className="qv-rating">
                <div className="qv-stars">
                  <i className="fa-solid fa-star" />
                  <i className="fa-solid fa-star" />
                  <i className="fa-solid fa-star" />
                  <i className="fa-solid fa-star" />
                  <i className="fa-solid fa-star" />
                </div>
                <span className="qv-review-count">(28 reviews)</span>
              </div>

              <div className="qv-price">{formatCurrency(numPrice)}</div>

              <div className="qv-meta">
                <div className="qv-meta-row">
                  <span className="qv-meta-label">SKU:</span>
                  <span className="qv-meta-value">{product.sku || 'GNX-9821'}</span>
                </div>
                <div className="qv-meta-row">
                  <span className="qv-meta-label">CATEGORY:</span>
                  <span className="qv-meta-value">
                    {product.category || 'Gaming Hardware & Esports'}
                  </span>
                </div>
                <div className="qv-meta-row">
                  <span className="qv-meta-label">AVAILABILITY:</span>
                  <span className="qv-meta-value text-success" style={{ color: '#10b981', fontWeight: 600 }}>
                    {isAvailable ? `In Stock (${product.stock} available)` : 'Currently unavailable'}
                  </span>
                </div>
              </div>

              <div className="qv-actions">
                <span className="qv-meta-label">QUANTITY:</span>
                
                <div className="qv-quantity-wrap">
                  <div className="qv-qty-selector">
                    <button 
                      type="button"
                      className="qv-qty-btn"
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    >
                      <i className="fa-solid fa-minus" />
                    </button>
                    <input 
                      type="number" 
                      className="qv-qty-input" 
                      value={quantity} 
                      min="1" 
                      readOnly 
                    />
                    <button 
                      type="button"
                      className="qv-qty-btn"
                      onClick={() => setQuantity(q => q + 1)}
                      disabled={!isAvailable || quantity >= product.stock}
                    >
                      <i className="fa-solid fa-plus" />
                    </button>
                  </div>
                  
                  <button 
                    type="button" 
                    className="qv-btn-add"
                    disabled={!isAvailable}
                    onClick={handleAddToCart}
                  >
                    ADD TO BAG
                  </button>
                </div>
                
                <button 
                  type="button" 
                  className="qv-btn-buy"
                  disabled={!isAvailable}
                  onClick={handleBuyNow}
                >
                  <i className="fa-solid fa-bolt" style={{ marginRight: '8px' }}></i>
                  BUY IT NOW
                </button>

                <div className="qv-view-details mt-3 text-center">
                  <Link 
                    to={productPath}
                    className="qv-full-link"
                    onClick={onClose}
                    style={{ color: '#38bdf8', fontSize: '13px', textDecoration: 'underline' }}
                  >
                    View Full Product Details &amp; Specifications &rarr;
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Direct Buy Razorpay Modal */}
      <RazorpayModal
        isOpen={isRazorpayOpen}
        onClose={() => setIsRazorpayOpen(false)}
        items={[{
          id: productId,
          title: title,
          name: title,
          price: numPrice,
          image: product.image,
          quantity: quantity
        }]}
        totalAmount={numPrice * quantity}
        onSuccess={() => onClose()}
      />
    </>
  );
}
