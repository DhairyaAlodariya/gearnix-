import { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../components/Header.jsx';
import MobileNav from '../components/MobileNav.jsx';
import MobileBottomNav from '../components/MobileBottomNav.jsx';
import Footer from '../components/Footer.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useAdmin } from '../admin/AdminContext.jsx';
import QuickViewModal from '../components/QuickViewModal.jsx';
import newArrivals from '../data/newArrivals.js';
import { formatCurrency, parsePrice } from '../utils/formatters.js';
import './ShopPage.css';

// Master product list
const allProducts = [
  ...newArrivals.headphone.map(p => ({ ...p, category: 'Headphones', categorySlug: 'headphones', inStock: true, catalogBacked: false })),
  ...newArrivals.keyboard.map(p => ({ ...p, category: 'Keyboards', categorySlug: 'keyboards', inStock: true, catalogBacked: false })),
  ...newArrivals.mouse.map(p => ({ ...p, category: 'Mouse', categorySlug: 'mouse', inStock: true, catalogBacked: false })),
  ...newArrivals.controller.map(p => ({ ...p, category: 'Controllers', categorySlug: 'controllers', inStock: true, catalogBacked: false })),
];

const CATEGORIES = [
  { id: 'headphones', name: 'Headphones', slug: 'headphones', title: 'HEADPHONES', match: ['headphone', 'headphones'] },
  { id: 'keyboards', name: 'Keyboards', slug: 'keyboards', title: 'KEYBOARDS', match: ['keyboard', 'keyboards'] },
  { id: 'mouse', name: 'Mouse', slug: 'mouse', title: 'MOUSE', match: ['mouse', 'mice'] },
  { id: 'controllers', name: 'Controllers', slug: 'controllers', title: 'CONTROLLERS', match: ['controller', 'controllers'] },
  { id: 'all', name: 'All Products', slug: 'all', title: 'PRODUCTS', match: ['all'] },
];

const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured' },
  { id: 'most-relevant', label: 'Most relevant' },
  { id: 'best-selling', label: 'Best selling' },
  { id: 'name-asc', label: 'Alphabetically, A-Z' },
  { id: 'name-desc', label: 'Alphabetically, Z-A' },
  { id: 'price-asc', label: 'Price, low to high' },
  { id: 'price-desc', label: 'Price, high to low' },
  { id: 'date-asc', label: 'Date, old to new' },
  { id: 'date-desc', label: 'Date, new to old' },
];

export default function ShopPage() {
  const { category: categoryParam } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchQuery = (searchParams.get('q') || '').trim();

  const { addToCart } = useCart();
  const { wishlistItems, addToWishlist, removeFromWishlist } = useWishlist();
  const { products: contextProducts, categories: contextCategories } = useAdmin();

  // Merge static categories with admin-created active categories
  const categoryList = useMemo(() => {
    const list = [...CATEGORIES];
    if (contextCategories && contextCategories.length > 0) {
      contextCategories.forEach(cat => {
        const slug = (cat.slug || cat.name.toLowerCase().replace(/\s+/g, '-'));
        const alreadyExists = list.some(c => c.slug === slug || c.id === slug);
        if (!alreadyExists && cat.status !== 'Draft' && cat.status !== 'Inactive') {
          list.splice(list.length - 1, 0, {
            id: slug,
            name: cat.name,
            slug: slug,
            title: cat.name.toUpperCase(),
            match: [slug, cat.name.toLowerCase()]
          });
        }
      });
    }
    return list;
  }, [contextCategories]);

  const sourceProducts = useMemo(() => {
    if (contextProducts && contextProducts.length > 0) {
      return contextProducts.map(p => {
        let slug = p.categorySlug;
        const catLower = (p.category || '').toLowerCase();
        if (!slug || (slug === 'keyboards' && !catLower.includes('keyboard'))) {
          if (catLower.includes('headphone')) slug = 'headphones';
          else if (catLower.includes('mouse') || catLower.includes('mice')) slug = 'mouse';
          else if (catLower.includes('controller')) slug = 'controllers';
          else if (catLower.includes('keyboard')) slug = 'keyboards';
          else if (p.category) slug = p.category.toLowerCase().replace(/\s+/g, '-');
        }
        return {
          ...p,
          categorySlug: slug || 'keyboards',
          inStock: p.stock > 0 && p.status !== 'Draft',
          catalogBacked: Boolean(p.catalogBacked)
        };
      });
    }
    return allProducts;
  }, [contextProducts]);

  // Find active category from URL
  const currentCategoryObj = useMemo(() => {
    if (!categoryParam || categoryParam === 'all') {
      return categoryList.find(c => c.id === 'all') || CATEGORIES[4];
    }
    const cleanParam = categoryParam.toLowerCase();
    const found = categoryList.find(c => c.match && c.match.includes(cleanParam));
    return found || categoryList.find(c => c.id === 'all') || CATEGORIES[4];
  }, [categoryParam, categoryList]);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [gridColumns, setGridColumns] = useState(3); // 3 (default), 2, or 1 (list)
  const [sortBy, setSortBy] = useState('name-asc');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const sortDropdownRef = useRef(null);

  // Close sort dropdown when clicked outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.target)) {
        setIsSortOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    let result = [...sourceProducts];

    // Filter by active category if not 'all'
    if (currentCategoryObj.id !== 'all') {
      result = result.filter(p => p.categorySlug === currentCategoryObj.id || (p.category && p.category.toLowerCase() === currentCategoryObj.name.toLowerCase()));
    }

    // Filter by search query if present
    if (searchQuery) {
      const qLower = searchQuery.toLowerCase();
      result = result.filter(p => 
        (p.title && p.title.toLowerCase().includes(qLower)) ||
        (p.category && p.category.toLowerCase().includes(qLower))
      );
    }

    // Sort
    if (sortBy === 'price-asc') {
      result.sort((a, b) => parsePrice(a.price) - parsePrice(b.price));
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
    } else if (sortBy === 'name-asc') {
      result.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'name-desc') {
      result.sort((a, b) => b.title.localeCompare(a.title));
    }

    return result;
  }, [sourceProducts, currentCategoryObj, sortBy, searchQuery]);

  const handleCategoryClick = (catSlug) => {
    if (catSlug === 'all') {
      navigate('/collections/all');
    } else {
      navigate(`/collections/${catSlug}`);
    }
    setIsMobileFilterOpen(false);
  };

  const currentSortLabel = useMemo(() => {
    const found = SORT_OPTIONS.find(s => s.id === sortBy);
    return found ? found.label : 'Alphabetically, A-Z';
  }, [sortBy]);

  return (
    <div className="shop-page-wrapper">
      {/* Global Header */}
      <div id="shopify-section-sections--15840383205583__header" className="shopify-section shopify-section-group-header-group">
        <Header />
        <MobileNav />
      </div>
      <MobileBottomNav />

      {/* Top Banner - Exactly like reference site */}
      <div className="shop-page-banner">
        <div className="container-fluid text-center">
          <h1 className="shop-banner-title">{currentCategoryObj.title}</h1>
          <nav className="shop-banner-breadcrumb" aria-label="breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb-dot">•</span>
            <span>{currentCategoryObj.name === 'All Products' ? 'Products' : currentCategoryObj.name}</span>
          </nav>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="shop-main-section">
        <div className="container-fluid">
          <div className="shop-layout-row">
            
            {/* Left Sidebar - Categories */}
            <aside className={`shop-categories-sidebar ${isMobileFilterOpen ? 'mobile-open' : ''}`}>
              <div className="categories-sidebar-header">
                <div className="sidebar-title-wrap">
                  <i className="fa-solid fa-bars categories-icon"></i>
                  <span className="categories-title-text">CATEGORIES</span>
                </div>
                <button 
                  className="close-sidebar-btn d-lg-none" 
                  onClick={() => setIsMobileFilterOpen(false)}
                  aria-label="Close categories"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>

              <div className="categories-pill-list">
                {categoryList.map(cat => {
                  const isActive = currentCategoryObj.id === cat.id;
                  const catCount = cat.id === 'all' 
                    ? sourceProducts.length 
                    : sourceProducts.filter(p => p.categorySlug === cat.id || (p.category && p.category.toLowerCase() === cat.name.toLowerCase())).length;

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      className={`category-pill-btn ${isActive ? 'active' : ''}`}
                      onClick={() => handleCategoryClick(cat.slug)}
                    >
                      <span className="category-pill-name">{cat.name}</span>
                      <span className="category-pill-count">({catCount})</span>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Right Main Content */}
            <div className="shop-products-content">
              {searchQuery && (
                <div className="shop-search-notice d-flex align-items-center justify-content-between mb-3 px-3 py-2 rounded" style={{ background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.25)', color: '#e2e8f0', fontSize: '14px' }}>
                  <span>
                    <i className="fa-solid fa-magnifying-glass me-2" style={{ color: '#38bdf8' }} />
                    Showing results for: <strong style={{ color: '#38bdf8' }}>"{searchQuery}"</strong> ({filteredProducts.length} items)
                  </span>
                  <button 
                    type="button" 
                    className="btn btn-sm text-decoration-none" 
                    style={{ color: '#38bdf8', fontSize: '13px' }}
                    onClick={() => navigate('/collections/all')}
                  >
                    <i className="fa-solid fa-xmark me-1" /> Clear Search
                  </button>
                </div>
              )}

              {/* Controls Toolbar */}
              <div className="shop-controls-bar">
                
                {/* Mobile Filter Toggle */}
                <button 
                  className="mobile-category-toggle-btn d-lg-none"
                  onClick={() => setIsMobileFilterOpen(true)}
                >
                  <i className="fa-solid fa-bars"></i>
                  <span>Categories ({currentCategoryObj.name})</span>
                </button>

                {/* Left: Custom Sort Dropdown */}
                <div className="shop-sort-container" ref={sortDropdownRef}>
                  <button 
                    type="button" 
                    className={`sort-trigger-btn ${isSortOpen ? 'open' : ''}`}
                    onClick={() => setIsSortOpen(prev => !prev)}
                    aria-expanded={isSortOpen}
                  >
                    <span className="sort-label-prefix">Sort by</span>
                    <strong className="sort-label-selected">{currentSortLabel}</strong>
                    <i className="fa-solid fa-chevron-down sort-chevron-icon"></i>
                  </button>

                  {isSortOpen && (
                    <div className="sort-dropdown-menu">
                      {SORT_OPTIONS.map(opt => {
                        const isSelected = opt.id === sortBy;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            className={`sort-dropdown-item ${isSelected ? 'selected' : ''}`}
                            onClick={() => {
                              setSortBy(opt.id);
                              setIsSortOpen(false);
                            }}
                          >
                            <span className="radio-circle">
                              {isSelected && <span className="radio-dot"></span>}
                            </span>
                            <span className="sort-item-text">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Right: Layout Toggle Buttons */}
                <div className="shop-layout-toggles">
                  {/* 3 Column Grid */}
                  <button 
                    type="button"
                    className={`layout-toggle-btn ${gridColumns === 3 ? 'active' : ''}`}
                    onClick={() => setGridColumns(3)}
                    title="3 Columns Grid"
                    aria-label="3 Columns Grid"
                  >
                    <i className="fa-solid fa-table-cells"></i>
                  </button>

                  {/* 2 Column Grid */}
                  <button 
                    type="button"
                    className={`layout-toggle-btn ${gridColumns === 2 ? 'active' : ''}`}
                    onClick={() => setGridColumns(2)}
                    title="2 Columns Grid"
                    aria-label="2 Columns Grid"
                  >
                    <i className="fa-solid fa-border-all"></i>
                  </button>

                  {/* List View */}
                  <button 
                    type="button"
                    className={`layout-toggle-btn ${gridColumns === 1 ? 'active' : ''}`}
                    onClick={() => setGridColumns(1)}
                    title="List View"
                    aria-label="List View"
                  >
                    <i className="fa-solid fa-list-ul"></i>
                  </button>
                </div>
              </div>

              {/* Product Grid / List */}
              <div className={`shop-products-grid layout-cols-${gridColumns}`}>
                {filteredProducts.map(p => {
                  const isWishlisted = Boolean(wishlistItems.find(w => w.id === p.title));

                  return (
                    <div 
                      key={p.title} 
                      className={`product-display-card ${gridColumns === 1 ? 'list-mode-card' : ''}`}
                    >
                      {/* Product Image Area */}
                      <div className="product-card-image-wrap">
                        {p.comparePrice && (
                          <span className="product-sale-badge">SALE</span>
                        )}
                        
                        <Link to={`/product/${p.id || encodeURIComponent(p.title)}`} className="product-image-container">
                          <img className="product-main-img" src={p.image} alt={p.title} />
                          {p.secondaryImage && (
                            <img className="product-hover-img" src={p.secondaryImage} alt={`${p.title} alternate`} />
                          )}
                        </Link>

                        {/* Floating Action Buttons */}
                        {gridColumns !== 1 && (
                          <div className="product-hover-actions">
                            {/* Wishlist */}
                            <button
                              type="button"
                              className={`card-action-btn ${isWishlisted ? 'active-wishlist' : ''}`}
                              onClick={(e) => {
                                e.preventDefault();
                                if (isWishlisted) {
                                  removeFromWishlist(p.title);
                                } else {
                                  addToWishlist({ id: p.title, name: p.title, price: p.price, image: p.image });
                                }
                              }}
                              title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                            >
                              <i className={isWishlisted ? "fa-solid fa-star" : "fa-regular fa-star"}></i>
                            </button>

                            {/* Add to Cart */}
                            <button
                              type="button"
                              className="card-action-btn"
                              disabled={!p.catalogBacked || !p.inStock}
                              onClick={(e) => {
                                e.preventDefault();
                                addToCart({ id: p.id, title: p.title, name: p.title, price: p.price, image: p.image });
                                document.body.classList.add('cart-canvas-open');
                              }}
                              title={p.catalogBacked ? 'Add to cart' : 'Connect to the product catalog to purchase'}
                            >
                              <i className="fa-solid fa-cart-shopping"></i>
                            </button>

                            {/* Quick View */}
                            <button
                              type="button"
                              className="card-action-btn"
                              onClick={(e) => {
                                e.preventDefault();
                                setSelectedProduct(p);
                              }}
                              title="Quick view"
                            >
                              <i className="fa-regular fa-eye"></i>
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Product Details Area */}
                      <div className="product-card-content">
                        <div className="product-category-tag">{p.category}</div>
                        <h3 className="product-card-title">
                          <Link 
                            to={`/product/${p.id || encodeURIComponent(p.title)}`}
                            className="product-title-link"
                            style={{ color: '#ffffff', textDecoration: 'none' }}
                          >
                            {p.title}
                          </Link>
                        </h3>

                        <div className="product-card-pricing">
                          {p.comparePrice && (
                            <span className="product-compare-price">{formatCurrency(p.comparePrice)}</span>
                          )}
                          <span className="product-current-price">{formatCurrency(p.price)}</span>
                        </div>

                        {/* List Mode Controls */}
                        {gridColumns === 1 && (
                          <div className="list-mode-actions">
                            <button
                              type="button"
                              className="btn btn-list-add-cart"
                              disabled={!p.catalogBacked || !p.inStock}
                              onClick={(e) => {
                                e.preventDefault();
                                addToCart({ id: p.id, title: p.title, name: p.title, price: p.price, image: p.image });
                                document.body.classList.add('cart-canvas-open');
                              }}
                            >
                              <i className="fa-solid fa-cart-shopping me-2"></i>
                              Add to cart
                            </button>

                            <button
                              type="button"
                              className="btn btn-list-quick-view"
                              onClick={() => setSelectedProduct(p)}
                            >
                              Quick View
                            </button>

                            <button
                              type="button"
                              className={`btn btn-list-wishlist ${isWishlisted ? 'active' : ''}`}
                              onClick={(e) => {
                                e.preventDefault();
                                if (isWishlisted) {
                                  removeFromWishlist(p.title);
                                } else {
                                  addToWishlist({ id: p.title, name: p.title, price: p.price, image: p.image });
                                }
                              }}
                              title="Wishlist"
                            >
                              <i className={isWishlisted ? "fa-solid fa-star text-warning" : "fa-regular fa-star"}></i>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* No Products Found State */}
              {filteredProducts.length === 0 && (
                <div className="shop-empty-state text-center">
                  <div className="empty-state-icon">
                    <i className="fa-solid fa-box-open"></i>
                  </div>
                  <h3>No products found in this category</h3>
                  <p>Check out our full collection of gaming gear and accessories.</p>
                  <button 
                    type="button" 
                    className="btn btn-all-products" 
                    onClick={() => handleCategoryClick('all')}
                  >
                    View All Products
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>
      </main>

      {/* Global Footer */}
      <Footer />

      {/* Quick View Modal */}
      <QuickViewModal 
        product={selectedProduct ? {
          id: selectedProduct.id,
          name: selectedProduct.title,
          price: selectedProduct.price,
          image: selectedProduct.image,
          category: selectedProduct.category,
          catalogBacked: selectedProduct.catalogBacked,
          stock: selectedProduct.stock
        } : null} 
        onClose={() => setSelectedProduct(null)} 
      />
    </div>
  );
}
