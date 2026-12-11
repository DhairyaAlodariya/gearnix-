import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './UtilityOverlay.css';


export default function UtilityOverlay() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (query) {
      navigate(`/collections/all?q=${encodeURIComponent(query)}`);
      // Close open utility panels and overlays
      document.querySelectorAll('.utility-panel, .utility-overlay').forEach(el => {
        el.classList.remove('is-active');
        if (el.classList.contains('utility-overlay')) el.setAttribute('hidden', '');
      });
      document.body.classList.remove('utility-panel-open');
    }
  };

  return (
    <>
      {/* Dark overlay backdrop */}
      <div className="utility-overlay" data-utility-close hidden />

      {/* ── SEARCH PANEL ── */}
      <aside
        className="utility-panel"
        id="searchCanvas"
        aria-hidden="true"
        aria-labelledby="searchCanvasTitle"
      >
        <div className="utility-panel__header">
          <h2 className="utility-panel__title" id="searchCanvasTitle">
            Search
          </h2>
          <button
            className="utility-panel__close"
            type="button"
            data-utility-close
            aria-label="Close search panel"
          >
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        <div className="utility-panel__body">
          <form className="utility-search" role="search" onSubmit={handleSearchSubmit}>
            <label className="visually-hidden" htmlFor="utilitySearchInput">
              Search products
            </label>
            <div className="utility-search__wrap">
              <i className="fa-solid fa-magnifying-glass utility-search__icon" />
              <input
                id="utilitySearchInput"
                className="utility-search__input"
                type="search"
                name="q"
                placeholder="Search gaming gear…"
                autoComplete="off"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button className="utility-search__submit" type="submit">
              Search
            </button>
          </form>
          <div className="utility-panel__section">
            <h3 className="utility-panel__section-title">Trending</h3>
            <div className="utility-chip-list">
              <Link to="/collections/mouse" data-utility-close>Gaming Mouse</Link>
              <Link to="/collections/keyboards" data-utility-close>Mechanical Keyboard</Link>
              <Link to="/collections/headphones" data-utility-close>Wireless Headset</Link>
              <Link to="/collections/controllers" data-utility-close>Controllers</Link>
            </div>
          </div>
        </div>
      </aside>

      {/* ── ACCOUNT PANEL ── (clone of reference site) */}
      <aside
        className="utility-panel utility-panel--account"
        id="headerSettingsPanel"
        aria-hidden="true"
        aria-labelledby="headerSettingsTitle"
      >
        {/* Panel top — logo + close */}
        <div className="accp__top">
          <div className="accp__logo">
            <i className="fa-solid fa-gamepad accp__logo-icon" />
            <span className="accp__logo-text">GEARNIX</span>
          </div>
          <button
            className="accp__close"
            type="button"
            data-utility-close
            aria-label="Close account panel"
          >
            <i className="fa-solid fa-xmark" />
          </button>
        </div>

        <div className="accp__body">
          {/* CUSTOMER ACCOUNT */}
          <div className="accp__section">
            <p className="accp__section-label">CUSTOMER ACCOUNT</p>
            <ul className="accp__link-list">
              <li>
                <Link to="/login" className="accp__link" data-utility-close>
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="accp__link" data-utility-close>
                  Register
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="accp__link" data-utility-close>
                  Wishlist
                </Link>
              </li>
              <li>
                <Link to="/my-orders" className="accp__link" data-utility-close style={{ color: '#00f0ff', fontWeight: '600' }}>
                  <i className="fa-solid fa-box" style={{ marginRight: '6px' }}></i> My Orders
                </Link>
              </li>
              <li>
                <Link to="/cart" className="accp__link" data-utility-close>
                  Check out / Cart
                </Link>
              </li>
              <li>
                <Link to="/admin/dashboard" className="accp__link" data-utility-close style={{ color: '#38bdf8' }}>
                  <i className="fa-solid fa-lock" style={{ marginRight: '6px' }}></i> Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* CUSTOMER CARE */}
          <div className="accp__section">
            <p className="accp__section-label">CUSTOMER CARE</p>
            <ul className="accp__link-list">
              <li>
                <Link to="/pages/about" className="accp__link" data-utility-close>
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/pages/contact" className="accp__link" data-utility-close>
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/blogs" className="accp__link" data-utility-close>
                  News &amp; Blogs
                </Link>
              </li>
              <li>
                <Link to="/collections/all" className="accp__link" data-utility-close>
                  All Products
                </Link>
              </li>
            </ul>
          </div>

          {/* CURRENCY */}
          <div className="accp__section">
            <p className="accp__section-label">CURRENCY</p>
            <div className="accp__currency-wrap">
              <select className="accp__currency-select" id="accp-currency-select">
                <option value="USD">🇺🇸 UNITED STATES | USD $</option>
                <option value="INR">🇮🇳 INDIA | INR ₹</option>
                <option value="EUR">🇪🇺 EUROPE | EUR €</option>
                <option value="GBP">🇬🇧 UNITED KINGDOM | GBP £</option>
              </select>
              <i className="fa-solid fa-chevron-down accp__currency-arrow" />
            </div>
          </div>

          {/* LANGUAGE */}
          <div className="accp__section">
            <p className="accp__section-label">LANGUAGE</p>
            <div className="accp__currency-wrap">
              <select className="accp__currency-select" id="accp-language-select">
                <option value="en">🇬🇧 ENGLISH</option>
                <option value="hi">🇮🇳 HINDI</option>
                <option value="es">🇪🇸 ESPAÑOL</option>
                <option value="fr">🇫🇷 FRANÇAIS</option>
              </select>
              <i className="fa-solid fa-chevron-down accp__currency-arrow" />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
