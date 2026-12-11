import { useState } from 'react';
import { Link } from 'react-router-dom';
import './NewArrivals.css';
import newArrivals from '../data/newArrivals.js';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useAdmin } from '../admin/AdminContext.jsx';
import { formatCurrency } from '../utils/formatters.js';
import QuickViewModal from './QuickViewModal.jsx';

const categories = [
  { id: 'mouse', label: 'Gaming Mouse' },
  { id: 'keyboard', label: 'Keyboards' },
  { id: 'controller', label: 'Gaming Controllers' },
  { id: 'headphone', label: 'Headphones' },
];

export default function NewArrivals() {
  const { wishlistItems, addToWishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { products: catalogProducts } = useAdmin();
  const [activeCategory, setActiveCategory] = useState('mouse');
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const categorySlugs = {
    mouse: 'mouse',
    keyboard: 'keyboards',
    controller: 'controllers',
    headphone: 'headphones'
  };
  const liveProducts = catalogProducts.filter(
    product => product.catalogBacked && product.status !== 'Draft' && product.categorySlug === categorySlugs[activeCategory]
  );
  const displayedProducts = liveProducts.length
    ? liveProducts.map(product => ({ ...product, secondaryImage: product.image }))
    : newArrivals[activeCategory].map(product => ({ ...product, catalogBacked: false }));

  function handleTabKeyDown(event, currentIndex) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;

    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (currentIndex + direction + categories.length) % categories.length;
    const nextCategory = categories[nextIndex];

    setActiveCategory(nextCategory.id);
    document.getElementById(`new-arrivals-tab-${nextCategory.id}`)?.focus();
  }

  return (
    <section className="section-new-arrivals" aria-labelledby="new-arrivals-title">
      <div className="distance">
        <div className="container-fluid">
          <div className="new-arrivals-shell">
            <div className="title_section text-center">
              <div className="title">
                <p id="new-arrivals-title">New Arrivals</p>
              </div>
              <div className="sub_title mt-15">
                <p>Equip Your Setup with the Latest Innovations in High-Performance Gear</p>
              </div>
            </div>

            <div
              className="new-arrivals-tabs"
              role="tablist"
              aria-label="New arrivals product categories"
            >
              {categories.map((category, index) => {
                const isActive = activeCategory === category.id;

                return (
                  <button
                    key={category.id}
                    id={`new-arrivals-tab-${category.id}`}
                    className={`new-arrivals-tab ${isActive ? 'is-active' : ''}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`new-arrivals-panel-${category.id}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActiveCategory(category.id)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                  >
                    <span>{category.label}</span>
                  </button>
                );
              })}
            </div>

            <div
              id={`new-arrivals-panel-${activeCategory}`}
              className="new-arrivals-grid"
              role="tabpanel"
              aria-labelledby={`new-arrivals-tab-${activeCategory}`}
              aria-live="polite"
            >
              {displayedProducts.map((product) => {
                const productPath = product.catalogBacked
                  ? `/product/${encodeURIComponent(product.id)}`
                  : `/collections/${categorySlugs[activeCategory]}`;
                const productId = product.id || product.title;
                const isWishlisted = wishlistItems.some(w => w.id === productId || w.id === product.title);
                return (
                <article className="arrival-card" key={productId}>
                  <Link to={productPath} className="arrival-card__media">
                    <img
                      className="arrival-card__image arrival-card__image--primary"
                      src={product.image}
                      alt={product.title}
                      loading="lazy"
                    />
                    <img
                      className="arrival-card__image arrival-card__image--secondary"
                      src={product.secondaryImage}
                      alt={`${product.title} alternate`}
                      loading="lazy"
                    />
                  </Link>
                  <div className="arrival-card__actions">
                    <button 
                      className={`arrival-card__action ${isWishlisted ? 'active-wishlist' : ''}`}
                      aria-label="Add To Wishlist"
                      onClick={(e) => {
                        e.preventDefault();
                        if (isWishlisted) {
                          removeFromWishlist(productId);
                        } else {
                          addToWishlist({
                            id: productId,
                            name: product.title,
                            price: product.price,
                            image: product.image
                          });
                        }
                      }}
                      style={{ border: 'none', background: 'transparent', cursor: 'pointer', outline: 'none' }}
                    >
                      <i className={isWishlisted ? "fa-solid fa-star" : "fa-regular fa-star"} />
                    </button>
                    <button 
                      className="arrival-card__action" 
                      aria-label="Add To Cart"
                      disabled={!product.catalogBacked || product.stock < 1}
                      onClick={(e) => {
                        e.preventDefault();
                        addToCart({
                          id: product.id,
                          title: product.title,
                          name: product.title,
                          price: product.price,
                          image: product.image
                        });
                        document.body.classList.add('cart-canvas-open');
                      }}
                      style={{ border: 'none', background: 'transparent', cursor: 'pointer', outline: 'none' }}
                    >
                      <i className="fa-solid fa-cart-shopping" />
                    </button>
                    <button 
                      type="button"
                      className="arrival-card__action" 
                      aria-label="Quick View"
                      onClick={() => setQuickViewProduct({
                        id: productId,
                        title: product.title,
                        name: product.title,
                        price: product.price,
                        image: product.image,
                        catalogBacked: product.catalogBacked,
                        stock: product.stock
                      })}
                      style={{ border: 'none', background: 'transparent', cursor: 'pointer', outline: 'none' }}
                    >
                      <i className="fa-regular fa-eye" />
                    </button>
                  </div>
                  <div className="arrival-card__body">
                    <h3 className="arrival-card__title">
                      <Link to={productPath}>{product.title}</Link>
                    </h3>
                    <div className="arrival-card__rating" aria-label="Rated 5 out of 5">
                      <span aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</span>
                    </div>
                    <div className="arrival-card__price-row">
                      <span className="arrival-card__price">{formatCurrency(product.price)}</span>
                      {product.comparePrice && (
                        <span className="arrival-card__compare">{formatCurrency(product.comparePrice)}</span>
                      )}
                    </div>
                  </div>
                </article>
              )})}
            </div>
          </div>
        </div>
      </div>

      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </section>
  );
}
