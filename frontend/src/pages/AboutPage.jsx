import { Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import MobileNav from '../components/MobileNav.jsx';
import MobileBottomNav from '../components/MobileBottomNav.jsx';
import Footer from '../components/Footer.jsx';
import './AboutPage.css';

export default function AboutPage() {
  return (
    <>
      <div id="shopify-section-sections--header" className="shopify-section shopify-section-group-header-group">
        <Header />
        <MobileNav />
      </div>
      <MobileBottomNav />

      <main className="about-page-main">
        {/* Hero Section */}
        <section className="about-hero-section text-center">
          <div className="container">
            <span className="about-badge">ABOUT GEARNIX</span>
            <h1 className="about-hero-title">
              Crafted For Precision. <br />
              <span className="text-highlight">Engineered For Esports.</span>
            </h1>
            <p className="about-hero-sub">
              Born from competitive gaming passion, Gearnix equips players worldwide with zero-compromise mechanical keyboards, high-DPI optical mice, and immersive spatial headsets.
            </p>
          </div>
        </section>

        {/* Stats Strip */}
        <section className="about-stats-section">
          <div className="container">
            <div className="row text-center">
              <div className="col-6 col-md-3 mb-3">
                <div className="stat-box">
                  <span className="stat-number">50K+</span>
                  <span className="stat-label">Active Pro Gamers</span>
                </div>
              </div>
              <div className="col-6 col-md-3 mb-3">
                <div className="stat-box">
                  <span className="stat-number">8,000Hz</span>
                  <span className="stat-label">Polling Rate Tech</span>
                </div>
              </div>
              <div className="col-6 col-md-3 mb-3">
                <div className="stat-box">
                  <span className="stat-number">99.4%</span>
                  <span className="stat-label">Satisfaction Rating</span>
                </div>
              </div>
              <div className="col-6 col-md-3 mb-3">
                <div className="stat-box">
                  <span className="stat-number">2-Year</span>
                  <span className="stat-label">Full Hardware Warranty</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Mission & Story */}
        <section className="about-story-section">
          <div className="container">
            <div className="row align-items-center">
              <div className="col-lg-6 mb-4 mb-lg-0">
                <div className="story-img-wrap">
                  <img 
                    src="/images/img-1-10.jpg" 
                    alt="Gearnix mechanical keyboard crafting" 
                    className="story-image"
                  />
                </div>
              </div>
              <div className="col-lg-6">
                <div className="story-content">
                  <span className="section-eyebrow">OUR PHILOSOPHY</span>
                  <h2>Every Millisecond Counts in the Arena</h2>
                  <p>
                    When defeat is determined by single-digit milliseconds, standard consumer peripherals fall short. At Gearnix, our engineering labs obsess over optical switch response curves, sensor debounce algorithms, and weight distribution balances.
                  </p>
                  <p>
                    Every mouse glide, mechanical keycap texture, and audio soundstage is field-tested by championship FPS and MOBA squads to ensure absolute tournament readiness right out of the box.
                  </p>

                  <div className="story-check-list">
                    <div className="story-check-item">
                      <i className="fa-solid fa-check"></i>
                      <span>Ultra-durable optical switches rated for 90M+ actuations</span>
                    </div>
                    <div className="story-check-item">
                      <i className="fa-solid fa-check"></i>
                      <span>Low-friction pure PTFE skates for frictionless flick precision</span>
                    </div>
                    <div className="story-check-item">
                      <i className="fa-solid fa-check"></i>
                      <span>Dual-band low-latency 2.4GHz wireless freedom</span>
                    </div>
                  </div>

                  <Link to="/collections/all" className="btn-explore-gear mt-4">
                    Explore Our Gear &rarr;
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Pillars */}
        <section className="about-pillars-section">
          <div className="container">
            <div className="title_section text-center mb-5">
              <div className="title">
                <p>The Gearnix Standard</p>
              </div>
              <div className="sub_title mt-15">
                <p>Three core promises built into every piece of hardware we ship</p>
              </div>
            </div>

            <div className="row">
              <div className="col-md-4 mb-4">
                <div className="pillar-card">
                  <div className="pillar-icon">
                    <i className="fa-solid fa-microchip"></i>
                  </div>
                  <h3>Esports-Grade Sensor Tech</h3>
                  <p>PixArt optical sensors delivering true 1:1 tracking without smoothing, filtering, or unwanted positive/negative acceleration.</p>
                </div>
              </div>

              <div className="col-md-4 mb-4">
                <div className="pillar-card">
                  <div className="pillar-icon">
                    <i className="fa-solid fa-award"></i>
                  </div>
                  <h3>Uncompromising Build</h3>
                  <p>Structural honeycomb internal chassis reinforcement, CNC aluminum top plates, and double-shot PBT keycaps immune to wear.</p>
                </div>
              </div>

              <div className="col-md-4 mb-4">
                <div className="pillar-card">
                  <div className="pillar-icon">
                    <i className="fa-solid fa-headset"></i>
                  </div>
                  <h3>Gamer-First Support</h3>
                  <p>Direct communication with hardware specialists, instant warranty swaps, and regular firmware feature expansions.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
