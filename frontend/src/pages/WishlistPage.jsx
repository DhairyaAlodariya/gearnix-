import { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import MobileNav from '../components/MobileNav.jsx';
import MobileBottomNav from '../components/MobileBottomNav.jsx';
import Footer from '../components/Footer.jsx';
import QuickViewModal from '../components/QuickViewModal.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useAdmin } from '../admin/AdminContext.jsx';
import { formatCurrency } from '../utils/formatters.js';
import './WishlistPage.css';

export default function WishlistPage() {
  const { wishlistItems, removeFromWishlist } = useWishlist();
  const { products } = useAdmin();
  const [selectedProduct, setSelectedProduct] = useState(null);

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

      <main className="wishlist-main">
        {/* Page Title & Breadcrumb */}
        <div className="wishlist-header-banner">
          <h1 className="wishlist-page-title">PAGE WISHLIST</h1>
          <div className="wishlist-breadcrumb">
            <Link to="/">Home</Link>
            <span className="separator">•</span>
            <span>Page Wishlist</span>
          </div>
        </div>

        {/* Wishlist Content Area */}
        <div className="wishlist-content">
          <div className="container-fluid" style={{ maxWidth: '1200px' }}>
            {wishlistItems.length === 0 ? (
              <div className="wishlist-empty">
                <i className="fa-regular fa-heart empty-icon" />
                <p>Your wishlist is currently empty.</p>
                <Link to="/collections/all" className="wishlist-btn-continue">
                  Continue Shopping
                </Link>
              </div>
            ) : (
              <div className="wishlist-list">
                {wishlistItems.map((item) => (
                  <div key={item.id} className="wishlist-card">
                    <div className="wishlist-card__left">
                      <button 
                        className="wishlist-remove-btn" 
                        aria-label="Remove item"
                        onClick={() => removeFromWishlist(item.id)}
                      >
                        <i className="fa-regular fa-trash-can" />
                      </button>
                      <div className="wishlist-item-img-wrap">
                        {/* Fallback image if actual product image is missing in dummy data */}
                        <img
                          src={item.image}
                          alt={item.name}
                          onError={(e) => {
                            e.target.src = 'https://placehold.co/100x100/eeeeee/999999?text=Image';
                          }}
                        />
                      </div>
                      <div className="wishlist-item-details">
                        <h3 className="wishlist-item-title">{item.name}</h3>
                        <div className="wishlist-item-price">{formatCurrency(item.price)}</div>
                        <div className="wishlist-item-date">
                          <i className="fa-regular fa-calendar" /> {item.date}
                        </div>
                      </div>
                    </div>
                    <div className="wishlist-card__right">
                      <button 
                        className="wishlist-quickview-btn"
                        onClick={() => {
                          const catalogProduct = products.find(
                            product => product.id === item.id || product.title === item.name
                          );
                          setSelectedProduct(catalogProduct
                            ? { ...item, ...catalogProduct, name: catalogProduct.title }
                            : { ...item, catalogBacked: false });
                        }}
                      >
                        Quick View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />

      {/* Quick View Modal */}
      <QuickViewModal 
        product={selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
      />
    </>
  );
}
