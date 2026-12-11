import { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import MobileNav from '../components/MobileNav.jsx';
import MobileBottomNav from '../components/MobileBottomNav.jsx';
import Footer from '../components/Footer.jsx';
import { useAdmin } from '../admin/AdminContext.jsx';
import './BlogsPage.css';

export default function BlogsPage() {
  const { blogs } = useAdmin();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['All', 'Hardware', 'Analysis', 'Guides', 'Esports'];

  const filteredBlogs = blogs.filter(b => {
    const matchesCat = selectedCategory === 'All' || (b.category || '').toLowerCase() === selectedCategory.toLowerCase();
    const matchesQuery = !searchQuery || 
      (b.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.content && b.content.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesQuery;
  });

  return (
    <>
      <div id="shopify-section-sections--header" className="shopify-section shopify-section-group-header-group">
        <Header />
        <MobileNav />
      </div>
      <MobileBottomNav />

      <main className="blogs-page-main">
        {/* Hero Banner */}
        <section className="blogs-hero-banner">
          <div className="container-fluid text-center">
            <h1 className="blogs-main-title">News &amp; Gaming Insights</h1>
            <p className="blogs-sub-title">
              Deep dives, hardware benchmarks, pro setups, and the future of competitive esports gear.
            </p>
            <div className="blogs-breadcrumb">
              <Link to="/">Home</Link>
              <span className="sep">•</span>
              <span>Our Blog</span>
            </div>
          </div>
        </section>

        <div className="container-fluid blogs-content-wrap">
          {/* Controls: Search & Category Pills */}
          <div className="blogs-filter-bar">
            <div className="blogs-cat-pills">
              {categories.map(cat => (
                <button
                  type="button"
                  key={cat}
                  className={`blog-cat-btn ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="blogs-search-box">
              <i className="fa-solid fa-magnifying-glass"></i>
              <input 
                type="text" 
                placeholder="Search esports guides & hardware..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Blogs Grid */}
          {filteredBlogs.length === 0 ? (
            <div className="blogs-empty text-center py-5">
              <i className="fa-regular fa-newspaper fa-3x text-muted mb-3"></i>
              <h3>No articles found</h3>
              <p>Try searching with another keyword or selecting a different category.</p>
            </div>
          ) : (
            <div className="row blogs-grid">
              {filteredBlogs.map((b) => (
                <div key={b.id} className="col-12 col-md-6 col-lg-4 mb-4">
                  <article className="blog-article-card">
                    <div className="blog-card-media">
                      <Link to={`/blogs/${b.id}`}>
                        <img 
                          src={b.image || '/images/IMG_9-min_802x604_crop_center.webp'} 
                          alt={b.title} 
                          onError={(e) => {
                            e.target.src = '/images/IMG_8-min_802x604_crop_center.webp';
                          }}
                        />
                      </Link>
                      <span className="blog-card-badge">{b.category || 'Hardware'}</span>
                    </div>

                    <div className="blog-card-body">
                      <div className="blog-card-meta">
                        <span className="blog-date">
                          <i className="fa-regular fa-calendar"></i> {b.date || 'Sep 24, 2026'}
                        </span>
                        <span className="blog-author">
                          <i className="fa-regular fa-user"></i> {b.author || 'Gearnix Team'}
                        </span>
                      </div>

                      <h2 className="blog-card-title">
                        <Link to={`/blogs/${b.id}`}>{b.title}</Link>
                      </h2>

                      <p className="blog-card-excerpt">
                        {b.content || 'Explore the competitive advantage gained through custom switch actuation, optical sensors, and ergonomic latency optimizations.'}
                      </p>

                      <Link to={`/blogs/${b.id}`} className="blog-read-link">
                        <span>Read Full Story</span>
                        <i className="fa-solid fa-arrow-right"></i>
                      </Link>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
