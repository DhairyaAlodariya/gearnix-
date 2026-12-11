import { Link } from 'react-router-dom';
import { useAdmin } from '../admin/AdminContext.jsx';
import './BlogSection.css';

export default function BlogSection() {
  const { blogs } = useAdmin();

  const displayBlogs = blogs && blogs.length > 0 ? blogs.slice(0, 4) : [
    {
      id: 'blog-1',
      image: '/images/IMG_9-min_802x604_crop_center.webp',
      title: 'Level Up Your Setup Essential Gear for Competitive Gaming',
      date: 'Aug 03, 2024',
      author: 'Gearnix Team',
      content: 'Choosing the right mechanical switches and polling rate gives you a distinct advantage in ultra-competitive FPS titles.'
    },
    {
      id: 'blog-2',
      image: '/images/IMG_8-min_802x604_crop_center.webp',
      title: 'Ultimate Guide to Choosing the Best Gaming Gear for Every Gamer',
      date: 'Aug 03, 2024',
      author: 'Gearnix Team',
      content: 'Modern 8000Hz hyper-polling wireless sensors now outperform traditional USB cables in response benchmarks.'
    },
    {
      id: 'blog-3',
      image: '/images/IMG_7-min_802x604_crop_center.webp',
      title: 'The Impact of High-Quality Headsets on Your Gaming Experience',
      date: 'Aug 03, 2024',
      author: 'Gearnix Team',
      content: 'Spatial 7.1 audio soundstages and ergonomic setups prevent fatigue during intense marathon tournament play.'
    },
    {
      id: 'blog-4',
      image: '/images/IMG_6-min_802x604_crop_center.webp',
      title: 'Top 10 Must-Have Gaming Accessories for Every Gamer',
      date: 'Aug 03, 2024',
      author: 'Gearnix Team',
      content: 'From cable bungees to glass mousepads, discover the subtle upgrades that make a massive difference in precision.'
    }
  ];

  return (
    <section className="section-blog">
      <div className="distance">
        <div className="container-fluid">
          <div className="title_section text-center">
            <div className="title">
              <p>Our Blog</p>
            </div>
            <div className="sub_title mt-15">
              <p>Explore the cutting edge of technology and innovation</p>
            </div>
          </div>
          <div className="blog-grid">
            {displayBlogs.map((post, i) => (
              <div key={post.id || i} className="sp-item">
                <article className="article--listing">
                  <div className="article__list-image-container">
                    <Link to={`/blogs/${post.id}`}>
                      <img 
                        src={post.image || '/images/IMG_9-min_802x604_crop_center.webp'} 
                        alt={post.title} 
                        loading="lazy" 
                        onError={(e) => { e.currentTarget.src = '/images/IMG_9-min_802x604_crop_center.webp'; }}
                      />
                    </Link>
                    <span className="article__date">{post.date || 'Sep 24, 2026'}</span>
                  </div>
                  <div className="media-body">
                    <span className="article__author">By {post.author || 'Gearnix Team'}</span>
                    <h3 className="article__title">
                      <Link to={`/blogs/${post.id}`}>{post.title}</Link>
                    </h3>
                    <div className="article__excerpt">
                      {post.content ? (post.content.length > 100 ? `${post.content.substring(0, 100)}...` : post.content) : 'Discover top insights into esports hardware performance...'}
                    </div>
                    <Link to={`/blogs/${post.id}`} className="view_all">
                      <span>Read more</span>
                      <i className="blog-arrow" aria-hidden="true"></i>
                    </Link>
                  </div>
                </article>
              </div>
            ))}
          </div>

          <div className="text-center mt-5">
            <Link to="/blogs" className="btn-view-all-blogs">
              View All Articles &rarr;
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
