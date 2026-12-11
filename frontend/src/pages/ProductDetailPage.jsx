import { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import MobileNav from '../components/MobileNav.jsx';
import MobileBottomNav from '../components/MobileBottomNav.jsx';
import Footer from '../components/Footer.jsx';
import { useAdmin } from '../admin/AdminContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { formatCurrency } from '../utils/formatters.js';
import { api } from '../services/api.js';
import RazorpayModal from '../components/RazorpayModal.jsx';
import QuickViewModal from '../components/QuickViewModal.jsx';
import './ProductDetailPage.css';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { products, currentUser } = useAdmin();
  const { addToCart, parsePrice } = useCart();
  const { wishlistItems, addToWishlist, removeFromWishlist } = useWishlist();

  // Find product by id or title slug with memoization
  const product = useMemo(() => {
    const decodedId = decodeURIComponent(id || '');
    return products.find(p => 
      p.id === decodedId || 
      p.title.toLowerCase() === decodedId.toLowerCase() ||
      p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') === decodedId.toLowerCase()
    ) || null;
  }, [products, id]);

  const [selectedImage, setSelectedImage] = useState(product?.image || '');
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState('Stealth Black');
  const [activeTab, setActiveTab] = useState('desc'); // 'desc', 'specs', 'shipping', 'reviews'
  const [isRazorpayOpen, setIsRazorpayOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [addedToast, setAddedToast] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    user_name: '',
    user_email: '',
    rating: 5,
    comment: ''
  });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState('');
  const [reviewErrorMsg, setReviewErrorMsg] = useState('');

  // Auto-fill user credentials into review form if logged in
  useEffect(() => {
    if (currentUser) {
      setReviewForm(f => ({
        ...f,
        user_name: f.user_name || currentUser.name || '',
        user_email: f.user_email || currentUser.email || ''
      }));
    }
  }, [currentUser]);

  // Fetch reviews for product
  useEffect(() => {
    if (!product?.id) return;
    let isMounted = true;
    api.products.getReviews(product.id)
      .then(res => {
        if (isMounted && res.success && Array.isArray(res.data)) {
          setReviews(res.data);
        }
      })
      .catch(() => {
        // Fallback or empty if not in DB
      });
    return () => { isMounted = false; };
  }, [product?.id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.user_name.trim() || !reviewForm.comment.trim()) {
      setReviewErrorMsg('Please provide your name and review feedback.');
      return;
    }
    setReviewSubmitting(true);
    setReviewErrorMsg('');
    try {
      const res = await api.products.addReview(product.id, reviewForm);
      if (res.success && res.data) {
        setReviews(prev => [res.data, ...prev]);
        setReviewSuccessMsg('Thank you! Your verified review has been published.');
        setReviewForm({
          user_name: currentUser?.name || '',
          user_email: currentUser?.email || '',
          rating: 5,
          comment: ''
        });
        setShowReviewForm(false);
        setTimeout(() => setReviewSuccessMsg(''), 5000);
      }
    } catch (err) {
      setReviewErrorMsg(err.message || 'Failed to submit review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  // Sync image when product changes
  useEffect(() => {
    if (product?.image) {
      setSelectedImage(product.image);
    }
    setQuantity(1);
    window.scrollTo(0, 0);
  }, [id, product]);

  // Sticky add-to-cart listener on scroll (with passive event listener)
  useEffect(() => {
    const handleScroll = () => {
      setShowStickyBar(window.scrollY > 500);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const numPrice = parsePrice(product?.price ?? 0);
  const numComparePrice = product?.comparePrice ? parsePrice(product.comparePrice) : null;
  const savings = numComparePrice && numComparePrice > numPrice ? (numComparePrice - numPrice).toFixed(2) : null;
  const isWishlisted = Boolean(product && wishlistItems.find(w => w.id === product.id || w.id === product.title));

  // Gallery images (product image + alternatives)
  const galleryImages = [
    product?.image,
    '/images/3_fb5a9e0b-2263-43eb-b897-afd1614451dd_540x.webp',
    '/images/1_1cdbd369-2009-4ac1-af11-43f178a69950_540x.webp',
    '/images/5_5dcff11e-9abe-4555-abe9-043d95c2b189_540x.webp'
  ];

  const isAvailable = Boolean(product && product.catalogBacked && product.status !== 'Draft' && product.stock > 0);
  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter(p => p.catalogBacked && p.id !== product.id && (p.categorySlug === product.categorySlug || p.category === product.category))
      .slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <div className="pdp-page-wrapper">
        <div id="shopify-section-sections--header" className="shopify-section shopify-section-group-header-group">
          <Header />
          <MobileNav />
        </div>
        <MobileBottomNav />
        <main className="pdp-main-content text-center py-5 my-5">
          <div className="container">
            <div className="pdp-notfound-card p-5 rounded" style={{ background: '#1c1924', border: '1px solid #302d36', maxWidth: '600px', margin: '40px auto' }}>
              <i className="fa-solid fa-gamepad fa-3x mb-3" style={{ color: '#00f0ff' }}></i>
              <h1 className="text-white mb-2" style={{ fontSize: '26px' }}>Product Not Found</h1>
              <p className="text-muted mb-4">This product is either unavailable, has been renamed, or is currently out of stock.</p>
              <Link to="/collections/all" className="btn btn-primary px-4 py-2" style={{ background: '#00f0ff', color: '#090d16', fontWeight: 'bold', border: 'none', borderRadius: '8px', textDecoration: 'none' }}>
                Browse All Gaming Gear
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const handleAddToCart = () => {
    if (!isAvailable || quantity > product.stock) return;
    addToCart({
      id: product.id || product.title,
      name: product.title,
      title: product.title,
      price: numPrice,
      image: selectedImage || product.image,
      color: selectedColor
    }, quantity);

    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2500);
    document.body.classList.add('cart-canvas-open');
  };

  const handleBuyNow = () => {
    if (!isAvailable || quantity > product.stock) return;
    setIsRazorpayOpen(true);
  };

  const toggleWishlist = () => {
    if (isWishlisted) {
      removeFromWishlist(product.id || product.title);
    } else {
      addToWishlist({
        id: product.id || product.title,
        name: product.title,
        price: formatCurrency(numPrice),
        image: product.image
      });
    }
  };

  return (
    <>
      <div id="shopify-section-sections--header" className="shopify-section shopify-section-group-header-group">
        <Header />
        <MobileNav />
      </div>
      <MobileBottomNav />

      <main className="pdp-main-content">
        {/* Breadcrumb Navigation */}
        <div className="pdp-breadcrumb-bar">
          <div className="container-fluid">
            <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span className="pdp-breadcrumb-sep">/</span>
              <Link to={`/collections/${product.categorySlug || 'all'}`}>
                {product.category || 'Hardware'}
              </Link>
              <span className="pdp-breadcrumb-sep">/</span>
              <span className="pdp-breadcrumb-current">{product.title}</span>
            </nav>
          </div>
        </div>

        {/* Product Showcase Grid */}
        <section className="pdp-showcase-section">
          <div className="container-fluid">
            <div className="pdp-grid">
              
              {/* Left Column: Image Gallery */}
              <div className="pdp-gallery-col">
                <div className="pdp-main-image-wrap">
                  {savings && (
                    <span className="pdp-badge-sale">SALE -{Math.round((savings / numComparePrice) * 100)}%</span>
                  )}
                  <button 
                    type="button" 
                    className={`pdp-btn-wishlist ${isWishlisted ? 'active' : ''}`}
                    onClick={toggleWishlist}
                    title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    <i className={isWishlisted ? "fa-solid fa-star" : "fa-regular fa-star"}></i>
                  </button>
                  <img 
                    src={selectedImage} 
                    alt={product.title} 
                    className="pdp-primary-img"
                    onError={(e) => {
                      e.target.src = '/images/6_ffe55de6-1256-45b9-bca0-00f85957e64d_540x.webp';
                    }}
                  />
                </div>

                {/* Thumbnails */}
                <div className="pdp-thumbnails-row">
                  {galleryImages.map((imgUrl, idx) => (
                    <button
                      type="button"
                      key={idx}
                      className={`pdp-thumb-btn ${selectedImage === imgUrl ? 'active' : ''}`}
                      onClick={() => setSelectedImage(imgUrl)}
                    >
                      <img src={imgUrl} alt={`${product.title} angle ${idx + 1}`} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Column: Product Meta, Pricing, Swatches, Buying Actions */}
              <div className="pdp-info-col">
                <div className="pdp-vendor-tag">GEARNIX ESPORTS HARDWARE</div>
                <h1 className="pdp-title">{product.title}</h1>

                {/* Rating & Review Counter */}
                <div className="pdp-rating-row">
                  <div className="pdp-stars">
                    <i className="fa-solid fa-star"></i>
                    <i className="fa-solid fa-star"></i>
                    <i className="fa-solid fa-star"></i>
                    <i className="fa-solid fa-star"></i>
                    <i className="fa-solid fa-star"></i>
                  </div>
                  <span className="pdp-rating-score">{product.rating || 4.9}</span>
                  <span className="pdp-review-count">(28 Verified Gamer Reviews)</span>
                  <span className={`pdp-stock-status ${isAvailable ? 'in-stock' : 'out-of-stock'}`}>
                    <span className="stock-dot"></span> {isAvailable ? `In Stock (${product.stock} available)` : 'Currently unavailable'}
                  </span>
                </div>

                {/* Pricing Box */}
                <div className="pdp-pricing-box">
                  <span className="pdp-price">{formatCurrency(numPrice)}</span>
                  {numComparePrice && (
                    <span className="pdp-compare-price">{formatCurrency(numComparePrice)}</span>
                  )}
                  {savings && (
                    <span className="pdp-savings-badge">Save {formatCurrency(savings)}</span>
                  )}
                </div>

                <p className="pdp-short-desc">
                  Engineered with tournament-grade hyper-polling sensors, ultra-durable switches rated for 90 million clicks, and zero-latency wireless connectivity built specifically for competitive esports.
                </p>

                {/* Color Swatch Options */}
                <div className="pdp-swatch-section">
                  <div className="swatch-label">
                    <span>COLOR:</span>
                    <strong>{selectedColor}</strong>
                  </div>
                  <div className="swatch-options">
                    {[
                      { name: 'Stealth Black', hex: '#18181b', border: '#3f3f46' },
                      { name: 'Glacier White', hex: '#f4f4f5', border: '#e4e4e7' },
                      { name: 'Cyber Neon', hex: '#06b6d4', border: '#0891b2' }
                    ].map(sw => (
                      <button
                        type="button"
                        key={sw.name}
                        className={`pdp-swatch-circle ${selectedColor === sw.name ? 'active' : ''}`}
                        style={{ backgroundColor: sw.hex, borderColor: sw.border }}
                        onClick={() => setSelectedColor(sw.name)}
                        title={sw.name}
                      >
                        {selectedColor === sw.name && <i className="fa-solid fa-check"></i>}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quantity and Actions */}
                <div className="pdp-purchase-actions">
                  <div className="pdp-qty-group">
                    <label className="pdp-qty-label">QUANTITY:</label>
                    <div className="pdp-qty-selector">
                      <button 
                        type="button" 
                        className="pdp-qty-btn"
                        onClick={() => setQuantity(q => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                      >
                        <i className="fa-solid fa-minus"></i>
                      </button>
                      <input 
                        type="number" 
                        className="pdp-qty-input" 
                        value={quantity} 
                        readOnly 
                      />
                      <button 
                        type="button" 
                        className="pdp-qty-btn"
                        onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                        disabled={!isAvailable || quantity >= product.stock}
                        aria-label="Increase quantity"
                      >
                        <i className="fa-solid fa-plus"></i>
                      </button>
                    </div>
                  </div>

                  <div className="pdp-button-group">
                    <button 
                      type="button" 
                      className="btn-pdp-cart"
                      onClick={handleAddToCart}
                      disabled={!isAvailable || quantity > product.stock}
                    >
                      <i className="fa-solid fa-cart-shopping"></i>
                      ADD TO BAG
                    </button>

                    <button 
                      type="button" 
                      className="btn-pdp-buy"
                      onClick={handleBuyNow}
                      disabled={!isAvailable || quantity > product.stock}
                    >
                      <i className="fa-solid fa-bolt"></i>
                      BUY IT NOW
                    </button>
                  </div>
                </div>

                {/* Trust Badges */}
                <div className="pdp-trust-grid">
                  <div className="trust-card">
                    <i className="fa-solid fa-truck-fast"></i>
                    <div>
                      <strong>Free Shipping</strong>
                      <span>Over ₹900 orders</span>
                    </div>
                  </div>
                  <div className="trust-card">
                    <i className="fa-solid fa-shield-halved"></i>
                    <div>
                      <strong>2-Year Warranty</strong>
                      <span>Official Hardware Guarantee</span>
                    </div>
                  </div>
                  <div className="trust-card">
                    <i className="fa-solid fa-rotate-left"></i>
                    <div>
                      <strong>30-Day Returns</strong>
                      <span>Risk-free trial period</span>
                    </div>
                  </div>
                  <div className="trust-card">
                    <i className="fa-solid fa-credit-card"></i>
                    <div>
                      <strong>Razorpay Secured</strong>
                      <span>UPI, Cards & NetBanking</span>
                    </div>
                  </div>
                </div>

                {/* SKU & Category Details */}
                <div className="pdp-meta-footer">
                  <div className="meta-line">
                    <span className="meta-title">SKU:</span>
                    <span className="meta-val">GNX-{product.id || '9820'}-PRO</span>
                  </div>
                  <div className="meta-line">
                    <span className="meta-title">CATEGORY:</span>
                    <span className="meta-val">{product.category || 'Hardware'}</span>
                  </div>
                  <div className="meta-line">
                    <span className="meta-title">TAGS:</span>
                    <span className="meta-val">Esports, Pro Gaming, RGB, Low-Latency</span>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </section>

        {/* Detailed Tabs: Overview, Specifications, Shipping, Reviews */}
        <section className="pdp-tabs-section">
          <div className="container-fluid">
            <div className="pdp-tabs-nav">
              <button
                type="button"
                className={`tab-link ${activeTab === 'desc' ? 'active' : ''}`}
                onClick={() => setActiveTab('desc')}
              >
                Description
              </button>
              <button
                type="button"
                className={`tab-link ${activeTab === 'specs' ? 'active' : ''}`}
                onClick={() => setActiveTab('specs')}
              >
                Specifications
              </button>
              <button
                type="button"
                className={`tab-link ${activeTab === 'shipping' ? 'active' : ''}`}
                onClick={() => setActiveTab('shipping')}
              >
                Shipping & Returns
              </button>
              <button
                type="button"
                className={`tab-link ${activeTab === 'reviews' ? 'active' : ''}`}
                onClick={() => setActiveTab('reviews')}
              >
                Customer Reviews ({reviews.length > 0 ? reviews.length : (product.reviews_count || 28)})
              </button>
            </div>

            <div className="pdp-tab-panel">
              {activeTab === 'desc' && (
                <div className="pdp-tab-content pdp-tab-desc">
                  <h3>Master Every Arena With Pro-Calibrated Performance</h3>
                  <p>
                    The <strong>{product.title}</strong> is precision-crafted for professional esports athletes and demanding gamers who tolerate zero compromises. Engineered with an ultra-lightweight structural chassis, high-grade PTFE glides, and customizable RGB lighting synchronization.
                  </p>
                  <h4>Key Feature Highlights</h4>
                  <ul>
                    <li>Hyper-Polling 8,000Hz technology transmits data 8 times faster than standard hardware.</li>
                    <li>Ergonomic shell designed in collaboration with tier-1 competitive players.</li>
                    <li>Braided ultra-flexible paracord and dual-band wireless 2.4GHz with zero dropouts.</li>
                    <li>On-board profile memory storing up to 5 customized DPI and lighting presets.</li>
                  </ul>
                </div>
              )}

              {activeTab === 'specs' && (
                <div className="pdp-tab-content pdp-tab-specs">
                  <table className="specs-table">
                    <tbody>
                      <tr>
                        <th>Sensor Type</th>
                        <td>PixArt 3395 Optical Sensor (Up to 26,000 DPI)</td>
                      </tr>
                      <tr>
                        <th>Polling Rate</th>
                        <td>1,000Hz / 4,000Hz / 8,000Hz Ultra-Fast Polling</td>
                      </tr>
                      <tr>
                        <th>Switch Lifecycle</th>
                        <td>Optical Gen-3 Rated for 90 Million Clicks</td>
                      </tr>
                      <tr>
                        <th>Weight</th>
                        <td>58 grams ultra-lightweight chassis</td>
                      </tr>
                      <tr>
                        <th>Connectivity</th>
                        <td>2.4GHz Wireless, Bluetooth 5.2, USB Type-C Wired Speedflex</td>
                      </tr>
                      <tr>
                        <th>Battery Life</th>
                        <td>Up to 90 Hours Continuous High-Performance Gaming</td>
                      </tr>
                      <tr>
                        <th>Compatibility</th>
                        <td>Windows 11/10, macOS, Linux, PS5, Xbox Series X</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'shipping' && (
                <div className="pdp-tab-content pdp-tab-shipping">
                  <h3>Shipping & Delivery Timeline</h3>
                  <p>We pack and ship orders directly from our regional fulfillment centers within 24 hours of payment verification.</p>
                  <ul>
                    <li><strong>Standard Delivery:</strong> 3-5 business days across domestic addresses.</li>
                    <li><strong>Free Express Shipping:</strong> Automatically applied to all orders above ₹900.</li>
                    <li><strong>30-Day Money Back Guarantee:</strong> Return your item in its original packaging within 30 days for a 100% refund.</li>
                  </ul>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="pdp-tab-content pdp-tab-reviews">
                  <div className="reviews-summary-header d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
                    <div className="rating-big-box">
                      <span className="big-rating-number">
                        {reviews.length > 0 
                          ? (reviews.reduce((s, r) => s + Number(r.rating || 5), 0) / reviews.length).toFixed(1)
                          : (product.rating || '4.9')}
                      </span>
                      <div className="pdp-stars">
                        <i className="fa-solid fa-star text-warning"></i>
                        <i className="fa-solid fa-star text-warning"></i>
                        <i className="fa-solid fa-star text-warning"></i>
                        <i className="fa-solid fa-star text-warning"></i>
                        <i className="fa-solid fa-star text-warning"></i>
                      </div>
                      <span className="based-on">
                        Based on {reviews.length > 0 ? reviews.length : (product.reviews_count || 28)} customer reviews
                      </span>
                    </div>

                    <button
                      type="button"
                      className="btn btn-primary px-4 py-2"
                      onClick={() => setShowReviewForm(prev => !prev)}
                    >
                      <i className={`fa-solid ${showReviewForm ? 'fa-xmark' : 'fa-pen-to-square'} me-2`}></i>
                      {showReviewForm ? 'Cancel Review' : 'Write a Review'}
                    </button>
                  </div>

                  {reviewSuccessMsg && (
                    <div className="alert alert-success d-flex align-items-center gap-2 mb-4" role="alert">
                      <i className="fa-solid fa-circle-check fs-5"></i>
                      <span>{reviewSuccessMsg}</span>
                    </div>
                  )}

                  {reviewErrorMsg && (
                    <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" role="alert">
                      <i className="fa-solid fa-circle-exclamation fs-5"></i>
                      <span>{reviewErrorMsg}</span>
                    </div>
                  )}

                  {/* Interactive Review Submission Form */}
                  {showReviewForm && (
                    <form onSubmit={handleReviewSubmit} className="pdp-review-form p-4 mb-4 rounded-3 border bg-light-subtle">
                      <h4 className="mb-3">Share Your Experience with {product.title}</h4>
                      <div className="mb-3">
                        <label className="form-label fw-semibold">Your Rating:</label>
                        <div className="d-flex gap-2">
                          {[1, 2, 3, 4, 5].map(star => (
                            <button
                              type="button"
                              key={star}
                              className="btn btn-sm btn-outline-warning border-0 p-1"
                              onClick={() => setReviewForm(f => ({ ...f, rating: star }))}
                              title={`${star} star`}
                            >
                              <i className={`fa-${star <= reviewForm.rating ? 'solid' : 'regular'} fa-star fs-4 text-warning`}></i>
                            </button>
                          ))}
                          <span className="ms-2 align-self-center text-muted fw-bold">({reviewForm.rating} / 5)</span>
                        </div>
                      </div>

                      <div className="row g-3 mb-3">
                        <div className="col-md-6">
                          <label className="form-label fw-semibold">Your Name *</label>
                          <input
                            type="text"
                            className="form-control"
                            required
                            placeholder="e.g. Alex Henderson"
                            value={reviewForm.user_name}
                            onChange={e => setReviewForm(f => ({ ...f, user_name: e.target.value }))}
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-semibold">Email Address (Optional)</label>
                          <input
                            type="email"
                            className="form-control"
                            placeholder="e.g. alex@example.com"
                            value={reviewForm.user_email}
                            onChange={e => setReviewForm(f => ({ ...f, user_email: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="mb-3">
                        <label className="form-label fw-semibold">Your Review *</label>
                        <textarea
                          className="form-control"
                          rows="4"
                          required
                          placeholder="How did this product perform? Share your feedback on build quality, battery, or switch feel..."
                          value={reviewForm.comment}
                          onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                        ></textarea>
                      </div>

                      <button
                        type="submit"
                        className="btn btn-primary px-4 py-2"
                        disabled={reviewSubmitting}
                      >
                        {reviewSubmitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Submitting Review...
                          </>
                        ) : (
                          'Submit Verified Review'
                        )}
                      </button>
                    </form>
                  )}

                  {/* Reviews List (Dynamic from MySQL, fallback if empty) */}
                  <div className="reviews-list">
                    {(reviews.length > 0 ? reviews : [
                      {
                        user_name: 'Marcus T. (Verified Gamer)',
                        rating: 5,
                        created_at: '2026-09-28',
                        comment: 'Switched from my old mouse to this and my tracking in competitive FPS improved right away. The weight is balanced perfectly and battery lasts over a week.'
                      },
                      {
                        user_name: 'Sarah K. (Streamer)',
                        rating: 5,
                        created_at: '2026-09-22',
                        comment: 'Clean RGB lighting, great software control, and the glides are super smooth on glass pads. Highly recommend!'
                      },
                      {
                        user_name: 'Vikram M.',
                        rating: 5,
                        created_at: '2026-09-15',
                        comment: 'Razorpay payment was instant, delivery reached in 3 days, and the unboxing experience felt premium.'
                      }
                    ]).map((rev, i) => (
                      <div key={rev.id || i} className="review-card mb-3 p-3 border rounded-3 bg-white">
                        <div className="review-top d-flex justify-content-between align-items-center mb-2">
                          <div className="review-author-wrap">
                            <strong>{rev.user_name || rev.name}</strong>
                            <span className="review-date text-muted ms-2 small">
                              {rev.created_at ? new Date(rev.created_at).toLocaleDateString() : 'Verified Purchase'}
                            </span>
                          </div>
                          <div className="pdp-stars">
                            {[...Array(Number(rev.rating || 5))].map((_, r) => (
                              <i key={r} className="fa-solid fa-star text-warning"></i>
                            ))}
                          </div>
                        </div>
                        <p className="review-body mb-0 text-secondary">{rev.comment || rev.body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Related Products Carousel / Grid */}
        {relatedProducts.length > 0 && (
          <section className="pdp-related-section">
            <div className="container-fluid">
              <div className="title_section text-center">
                <div className="title">
                  <p>You May Also Like</p>
                </div>
                <div className="sub_title mt-15">
                  <p>Complete your battle station with complementary esports hardware</p>
                </div>
              </div>

              <div className="row pdp-related-grid mt-4">
                {relatedProducts.map(rel => {
                  const relPrice = parsePrice(rel.price);
                  return (
                    <div key={rel.id} className="col-6 col-lg-3">
                      <div className="related-card">
                        <div className="related-img-wrap">
                          <Link to={`/product/${rel.id || rel.title}`}>
                            <img src={rel.image} alt={rel.title} />
                          </Link>
                          <div className="related-hover-actions">
                            <button
                              type="button"
                              className="rel-action-btn"
                              onClick={() => setQuickViewProduct(rel)}
                              title="Quick View"
                            >
                              <i className="fa-regular fa-eye"></i>
                            </button>
                            <button
                              type="button"
                              className="rel-action-btn"
                              onClick={() => {
                                addToCart({
                                  id: rel.id || rel.title,
                                  title: rel.title,
                                  name: rel.title,
                                  price: relPrice,
                                  image: rel.image
                                }, 1);
                                document.body.classList.add('cart-canvas-open');
                              }}
                              title="Add to Cart"
                            >
                              <i className="fa-solid fa-cart-shopping"></i>
                            </button>
                          </div>
                        </div>
                        <div className="related-content">
                          <span className="related-category">{rel.category}</span>
                          <h4 className="related-title">
                            <Link to={`/product/${rel.id || rel.title}`}>{rel.title}</Link>
                          </h4>
                          <span className="related-price">{formatCurrency(relPrice)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Sticky Add-To-Cart Footer on Scroll */}
        {showStickyBar && (
          <div className="pdp-sticky-bar">
            <div className="container-fluid d-flex align-items-center justify-content-between">
              <div className="sticky-info-wrap">
                <img src={selectedImage || product.image} alt={product.title} className="sticky-thumb" />
                <div className="sticky-text">
                  <span className="sticky-title">{product.title}</span>
                  <span className="sticky-price">{formatCurrency(numPrice)}</span>
                </div>
              </div>

              <div className="sticky-actions-wrap">
                <button 
                  type="button" 
                  className="btn-sticky-cart"
                  onClick={handleAddToCart}
                >
                  <i className="fa-solid fa-cart-shopping"></i>
                  ADD TO BAG
                </button>
                <button 
                  type="button" 
                  className="btn-sticky-buy"
                  onClick={handleBuyNow}
                >
                  <i className="fa-solid fa-bolt"></i>
                  BUY IT NOW
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast Alert */}
        {addedToast && (
          <div className="pdp-toast-alert">
            <i className="fa-solid fa-circle-check"></i>
            <span>Added to your bag!</span>
          </div>
        )}
      </main>

      {/* Razorpay Modal for Direct Buy */}
      <RazorpayModal
        isOpen={isRazorpayOpen}
        onClose={() => setIsRazorpayOpen(false)}
        items={[{
          id: product.id || product.title,
          title: product.title,
          name: product.title,
          price: numPrice,
          image: selectedImage || product.image,
          quantity: quantity
        }]}
        totalAmount={numPrice * quantity}
      />

      {/* Quick View Modal for Related Products */}
      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}

      <Footer />
    </>
  );
}
