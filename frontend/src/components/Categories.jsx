import { Link } from 'react-router-dom';
import { useAdmin } from '../admin/AdminContext.jsx';
import './Categories.css';

const defaultCategoryImages = {
  keyboards: '/images/img-1-3_580x.webp',
  mouse: '/images/img-1-4_580x.webp',
  headphones: '/images/img-1-5_580x.webp',
  controllers: '/images/img-1-6_580x.webp',
};

export default function Categories() {
  const { categories } = useAdmin();

  const activeCategories = (categories && categories.length > 0)
    ? categories.filter(c => c.status === 'Active' || !c.status)
    : [
        { name: 'Keyboards', slug: 'keyboards', image: '/images/img-1-3_580x.webp' },
        { name: 'Gaming Mouse', slug: 'mouse', image: '/images/img-1-4_580x.webp' },
        { name: 'Headphones', slug: 'headphones', image: '/images/img-1-5_580x.webp' },
        { name: 'Gaming Controllers', slug: 'controllers', image: '/images/img-1-6_580x.webp' },
      ];

  return (
    <section className="section-slider-image section-categories">
      <div className="distance">
        <div className="container-fluid">
          <div className="title_section text-center">
            <div className="title">
              <p>CATEGORIES</p>
            </div>
          </div>
          <div className="row categories-grid">
            {activeCategories.map((c, i) => {
              const blockClass = `block-${(i % 4) + 1}`;
              const link = `/collections/${c.slug}`;
              const img = c.image || defaultCategoryImages[c.slug] || '/images/img-1-3_580x.webp';
              return (
                <div key={c.id || c.slug || i} className="col-6 col-xl-3 col-lg-3 col-md-6">
                  <div className={`image-slider__item position-relative overflow-hidden ${blockClass}`}>
                    <Link to={link} className="image-slider__link" aria-label={`Shop ${c.name}`}>
                      <div className="respone_image">
                        <img src={img} alt={c.name} />
                      </div>
                    </Link>
                    <div className="bl_t position-absolute">
                      <div className="title font-500 f_pr">{c.name}</div>
                      <Link
                        to={link}
                        className="btn-shopnow font-500 mt-10 d-inline-flex align-items-center"
                      >
                        <span>Shop Now</span>
                        <i aria-hidden="true"></i>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
