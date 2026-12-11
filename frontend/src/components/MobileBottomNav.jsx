import { Link, useLocation } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext.jsx';

export default function MobileBottomNav() {
  const { wishlistItems } = useWishlist();
  const location = useLocation();

  const isHome = location.pathname === '/';
  const isShop = location.pathname.startsWith('/collections');
  const isWishlist = location.pathname === '/wishlist' || location.pathname === '/pages/page-wishlist';

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile quick links">
      <Link to="/" className={`mobile-bottom-nav__item ${isHome ? 'is-active' : ''}`} aria-label="Home">
        <i className="fa-solid fa-house"></i>
        <span>Home</span>
      </Link>
      <Link to="/collections/all" className={`mobile-bottom-nav__item ${isShop ? 'is-active' : ''}`} aria-label="Shopping">
        <i className="fa-solid fa-table-cells-large"></i>
        <span>Shopping</span>
      </Link>
      <Link
        to="/wishlist"
        className={`mobile-bottom-nav__item ${isWishlist ? 'is-active' : ''}`}
        aria-label="Wishlist"
      >
        <i className="fa-regular fa-heart"></i>
        <span>Wishlist</span>
        <span className="mobile-bottom-nav__badge">{wishlistItems.length}</span>
      </Link>
      <button
        type="button"
        className="mobile-bottom-nav__item nov_btn_act"
        data-toggle="header_settings"
        data-overlay="true"
        aria-label="Account"
        style={{ background: 'none', border: 'none', color: 'inherit' }}
      >
        <i className="fa-regular fa-user"></i>
        <span>Account</span>
      </button>
    </nav>
  );
}
