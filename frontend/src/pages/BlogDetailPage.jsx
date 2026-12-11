import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import MobileNav from '../components/MobileNav.jsx';
import MobileBottomNav from '../components/MobileBottomNav.jsx';
import Footer from '../components/Footer.jsx';
import { useAdmin } from '../admin/AdminContext.jsx';
import './BlogDetailPage.css';

export default function BlogDetailPage() {
  const { id } = useParams();
  const { blogs } = useAdmin();

  const blog = blogs.find(b => b.id === id || b.slug === id) || blogs[0] || {
    id: 'blog-1',
    title: 'Top 5 Mechanical Keyboards for Esports in 2026',
    author: 'Admin Vance',
    category: 'Hardware',
    date: '2026-09-24',
    views: 3420,
    image: '/images/IMG_9-min_802x604_crop_center.webp',
    content: 'Choosing the right mechanical switches and polling rate gives you a distinct advantage in ultra-competitive FPS titles.'
  };

  const [comments, setComments] = useState([
    {
      author: 'Marcus Vance',
      date: 'Sep 26, 2026',
      text: 'Great breakdown! Switched to rapid-trigger hall effect switches last month and the counter-strafing difference is unbelievable.'
    },
    {
      author: 'Elena R.',
      date: 'Sep 25, 2026',
      text: 'Loved the section on switch actuation point calibration. More tech deep dives please!'
    }
  ]);

  const [newComment, setNewComment] = useState({ name: '', text: '' });
  const [submittedAlert, setSubmittedAlert] = useState(false);

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!newComment.name || !newComment.text) return;
    setComments(prev => [
      ...prev,
      {
        author: newComment.name,
        date: 'Just now',
        text: newComment.text
      }
    ]);
    setNewComment({ name: '', text: '' });
    setSubmittedAlert(true);
    setTimeout(() => setSubmittedAlert(false), 3000);
  };

  const relatedArticles = blogs.filter(b => b.id !== blog.id).slice(0, 3);

  return (
    <>
      <div id="shopify-section-sections--header" className="shopify-section shopify-section-group-header-group">
        <Header />
        <MobileNav />
      </div>
      <MobileBottomNav />

      <main className="blog-detail-main">
        {/* Breadcrumb */}
        <div className="blog-breadcrumb-bar">
          <div className="container">
            <nav className="blog-nav-bread">
              <Link to="/">Home</Link>
              <span className="sep">/</span>
              <Link to="/blogs">News &amp; Blogs</Link>
              <span className="sep">/</span>
              <span className="current">{blog.title}</span>
            </nav>
          </div>
        </div>

        {/* Article Container */}
        <article className="blog-article-full container">
          <header className="blog-header-section text-center">
            <span className="blog-category-badge">{blog.category || 'Hardware'}</span>
            <h1 className="blog-full-title">{blog.title}</h1>
            
            <div className="blog-author-strip">
              <div className="author-avatar-chip">
                <i className="fa-solid fa-user-ninja"></i>
                <span>{blog.author || 'Gearnix Editorial'}</span>
              </div>
              <span className="dot">•</span>
              <span>Published on {blog.date || 'Sep 24, 2026'}</span>
              <span className="dot">•</span>
              <span>5 Min Read</span>
            </div>
          </header>

          {/* Hero Image */}
          <div className="blog-banner-wrap">
            <img 
              src={blog.image || '/images/IMG_9-min_802x604_crop_center.webp'} 
              alt={blog.title} 
              className="blog-hero-image"
              onError={(e) => {
                e.target.src = '/images/IMG_8-min_802x604_crop_center.webp';
              }}
            />
          </div>

          {/* Article Body */}
          <div className="blog-body-text">
            <p className="lead-paragraph">
              {blog.content} In competitive tier-1 gaming, matches are won and lost on fractional millisecond margins. From input registration speed to ergonomic stability during 10-hour marathon sessions, hardware choices directly define execution.
            </p>

            <h2>1. Actuation Thresholds &amp; Rapid Trigger Calibration</h2>
            <p>
              Traditional mechanical leaves are bound by physical debounce algorithms to suppress double-clicks. Modern magnetic hall effect sensors eliminate physical contacts entirely, allowing real-time actuation reset points down to 0.1mm. This enables instantaneous strafe halts and faster peek recoil resets in high-stakes tactical shooters.
            </p>

            <blockquote>
              "Latency isn't just about raw USB polling — it's about the entire loop from finger depression to server frame acknowledgment."
            </blockquote>

            <h2>2. Acoustic Dampening &amp; Chassis Flex</h2>
            <p>
              High-grade CNC aluminum cases paired with poron foam gaskets absorb unwanted vibrational resonance. A stable typing deck minimizes finger fatigue and preserves consistent actuation force across every row of the layout.
            </p>

            <h2>3. Wireless 2.4GHz vs 8,000Hz Ultra-Polling</h2>
            <p>
              With custom micro-controller chips and Nordic RF radios, high-performance wireless transmissions now clock packet intervals every 0.125 milliseconds. The physical tether has finally been rendered obsolete without sacrificing a single microsecond of responsiveness.
            </p>

            <div className="blog-tags-row">
              <span className="tags-label">TAGS:</span>
              <span className="blog-tag">Esports</span>
              <span className="blog-tag">Hardware</span>
              <span className="blog-tag">Competitive</span>
              <span className="blog-tag">Low-Latency</span>
            </div>
          </div>

          {/* Author Box */}
          <div className="blog-author-card">
            <div className="author-icon-circle">
              <i className="fa-solid fa-user-astronaut"></i>
            </div>
            <div className="author-info">
              <h4>Written by {blog.author || 'Gearnix Team'}</h4>
              <p>Senior Hardware Analyst at Gearnix. Specializing in mechanical switch engineering, sensor telemetry, and tournament setups for pro esports athletes.</p>
            </div>
          </div>

          {/* Comments Section */}
          <section className="blog-comments-section">
            <h3 className="comments-heading">Discussion &amp; Feedback ({comments.length})</h3>

            <div className="comments-list">
              {comments.map((c, i) => (
                <div key={i} className="comment-bubble">
                  <div className="comment-header">
                    <strong>{c.author}</strong>
                    <span className="comment-date">{c.date}</span>
                  </div>
                  <p className="comment-text">{c.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleCommentSubmit} className="comment-form-card">
              <h4>Leave a Thought</h4>
              {submittedAlert && (
                <div className="alert alert-success" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', padding: '10px 14px', borderRadius: '6px', marginBottom: '14px' }}>
                  Thank you! Your comment has been posted.
                </div>
              )}
              <div className="form-group mb-3">
                <input 
                  type="text" 
                  placeholder="Your Name *" 
                  className="form-control-custom"
                  value={newComment.name}
                  onChange={(e) => setNewComment(p => ({ ...p, name: e.target.value }))}
                  required 
                />
              </div>
              <div className="form-group mb-3">
                <textarea 
                  rows="4" 
                  placeholder="Write your comment or question here..." 
                  className="form-control-custom"
                  value={newComment.text}
                  onChange={(e) => setNewComment(p => ({ ...p, text: e.target.value }))}
                  required
                ></textarea>
              </div>
              <button type="submit" className="btn-submit-comment">Post Comment</button>
            </form>
          </section>

          {/* Related Articles */}
          {relatedArticles.length > 0 && (
            <div className="blog-related-articles">
              <h3 className="section-title text-center mb-4">Related Insights</h3>
              <div className="row">
                {relatedArticles.map(rel => (
                  <div key={rel.id} className="col-md-4 mb-3">
                    <div className="related-blog-mini">
                      <Link to={`/blogs/${rel.id}`}>
                        <img src={rel.image} alt={rel.title} />
                      </Link>
                      <div className="p-3">
                        <span className="mini-cat">{rel.category}</span>
                        <h5 className="mini-title">
                          <Link to={`/blogs/${rel.id}`}>{rel.title}</Link>
                        </h5>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </article>
      </main>

      <Footer />
    </>
  );
}
