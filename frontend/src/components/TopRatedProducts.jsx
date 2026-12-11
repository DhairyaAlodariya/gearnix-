import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useAdmin } from '../admin/AdminContext.jsx';
import { formatCurrency } from '../utils/formatters.js';
import QuickViewModal from './QuickViewModal.jsx';
import './TopRatedProducts.css';

const products = [
  {
    id: 'prod-ms-1',
    title: 'Nova Pro Gaming Mouse',
    img: '/images/1_1cdbd369-2009-4ac1-af11-43f178a69950_540x.webp',
    imgAlt: '/images/5_5dcff11e-9abe-4555-abe9-043d95c2b189_540x.webp',
    price: '$180.00',
    ratingClass: 'top-rated-rating--filled',
  },
  {
    id: 'prod-ms-2',
    title: 'Titan Wireless Gaming Mouse',
    img: '/images/4_92a5ebaf-ad49-4489-b8c0-186aa464514e_540x.webp',
    imgAlt: '/images/2_3eb15383-0ff8-49c5-9fd5-bc75385bccfa_540x.webp',
    price: '$198.00',
    ratingClass: 'top-rated-rating--filled',
  },
  {
    id: 'prod-ms-3',
    title: 'Apex Glide Wireless Gaming Mouse',
    img: '/images/3_fb5a9e0b-2263-43eb-b897-afd1614451dd_540x.webp',
    imgAlt: '/images/2_3eb15383-0ff8-49c5-9fd5-bc75385bccfa_540x.webp',
    price: '$215.00',
    ratingClass: 'top-rated-rating--filled',
  },
  {
    id: 'prod-ms-4',
    title: 'Eclipse RGB Gaming Mouse',
    img: '/images/6_ffe55de6-1256-45b9-bca0-00f85957e64d_540x.webp',
    imgAlt: '/images/3_fb5a9e0b-2263-43eb-b897-afd1614451dd_540x.webp',
    price: '$164.00',
    ratingClass: 'top-rated-rating--filled',
  },
];

export default function TopRatedProducts() {
  const { wishlistItems, addToWishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { products: catalogProducts } = useAdmin();
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const liveProducts = catalogProducts.filter(
    product => product.catalogBacked && product.status !== 'Draft' && product.categorySlug === 'mouse'
  );
  const displayedProducts = liveProducts.length
    ? liveProducts.slice(0, 4).map(product => ({
        ...product,
        img: product.image,
        imgAlt: product.image
      }))
    : products.map(product => ({ ...product, catalogBacked: false }));

  return (
    <section className="section-product-slider">
      <div className="distance position-relative">
        <div className="container-fluid">
          <div className="title_section text-center">
            <div className="title">
              <p>Top Rated Product's</p>
            </div>
            <div className="sub_title mt-15">
              <p>Master Your Battleground Elevate Your Game with Our Elite-Reviewed Gear</p>
            </div>
          </div>
          <div className="row top-rated-grid">
            {displayedProducts.map((p, i) => {
              const productPath = p.catalogBacked ? `/product/${p.id}` : '/collections/mouse';
              return (
              <div key={i} className="col-6 col-xl-3 col-lg-3 col-md-6">
                <article className="top-rated-card">
                  <Link to={productPath} className="top-rated-media">
                    <img
                      className="top-rated-image top-rated-image--primary"
                      src={p.img}
                      alt={p.title}
                      onError={(e) => { e.currentTarget.src = '/images/1_1cdbd369-2009-4ac1-af11-43f178a69950_540x.webp'; }}
                    />
                    <img
                      className="top-rated-image top-rated-image--secondary"
                      src={p.imgAlt}
                      alt={p.title + ' alternate'}
                      onError={(e) => { e.currentTarget.src = '/images/2_3eb15383-0ff8-49c5-9fd5-bc75385bccfa_540x.webp'; }}
                    />
                  </Link>
                  <div className="top-rated-actions">
                    <button 
                      className={`top-rated-action ${wishlistItems.find(w => w.id === p.id) ? 'active-wishlist' : ''}`}
                      aria-label="Add To Wishlist"
                      onClick={(e) => {
                        e.preventDefault();
                        if (wishlistItems.find(w => w.id === p.id)) {
                          removeFromWishlist(p.id);
                        } else {
                          addToWishlist({
                            id: p.id,
                            name: p.title,
                            price: p.price,
                            image: p.img
                          });
                        }
                      }}
                      style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
                    >
                      <i className={wishlistItems.find(w => w.id === p.id) ? "fa-solid fa-star" : "fa-regular fa-star"}></i>
                    </button>
                    <button 
                      className="top-rated-action" 
                      aria-label="Add To Cart"
                      disabled={!p.catalogBacked || p.stock < 1}
                      onClick={(e) => {
                        e.preventDefault();
                        addToCart({
                          id: p.id,
                          title: p.title,
                          name: p.title,
                          price: p.price,
                          image: p.img,
                          catalogBacked: p.catalogBacked,
                          stock: p.stock
                        });
                        document.body.classList.add('cart-canvas-open');
                      }}
                      style={{ border: 'none', background: 'transparent', cursor: 'pointer', outline: 'none' }}
                    >
                      <i className="fa-solid fa-cart-shopping"></i>
                    </button>
                    <button 
                      type="button"
                      className="top-rated-action" 
                      aria-label="Quick View"
                      onClick={() => setQuickViewProduct({
                        id: p.id,
                        title: p.title,
                        name: p.title,
                        price: p.price,
                        image: p.img,
                        catalogBacked: p.catalogBacked,
                        stock: p.stock
                      })}
                      style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
                    >
                      <i className="fa-regular fa-eye"></i>
                    </button>
                  </div>
                  <div className="top-rated-body">
                    <h3 className="top-rated-title">
                      <Link to={productPath}>{p.title}</Link>
                    </h3>
                    <div
                      className={'top-rated-rating ' + p.ratingClass}
                      aria-label="Rated 5 out of 5"
                    >
                      <span>&#9733;&#9733;&#9733;&#9733;&#9733;</span>
                    </div>
                    <div className="top-rated-price">{formatCurrency(p.price)}</div>
                  </div>
                </article>
              </div>
            )})}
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
