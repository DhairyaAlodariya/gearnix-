import { Link } from 'react-router-dom';
import './CartRecommendations.css';

const recommendedProducts = [
  {
    id: 'rec-1',
    title: 'Nebula Ranger',
    price: '₹19.99',
    image: '/images/2_3eb15383-0ff8-49c5-9fd5-bc75385bccfa_540x.webp',
  },
  {
    id: 'rec-2',
    title: 'Eclipse Vortex',
    price: '₹19.99',
    image: '/images/5_760423b4-94cc-4aaf-9c22-84dd3fec331a_540x.webp',
  },
  {
    id: 'rec-3',
    title: 'Zephyr Wireless Gaming',
    price: '₹19.99',
    image: '/images/1_1cdbd369-2009-4ac1-af11-43f178a69950_540x.webp',
  },
  {
    id: 'rec-4',
    title: 'Onyx Predator',
    price: '₹19.99',
    image: '/images/img-1-9.webp',
  },
];

export default function CartRecommendations() {
  return (
    <div className="cart-recommendations">
      <h2 className="recommendations-title">You may also like these products</h2>
      <div className="recommendations-grid">
        {recommendedProducts.map((product) => (
          <div key={product.id} className="recommendation-card">
            <Link to="#" className="recommendation-img-link">
              <div className="recommendation-img-wrap">
                <img src={product.image} alt={product.title} />
              </div>
            </Link>
            <div className="recommendation-info">
              <h3 className="recommendation-name">
                <Link to="#">{product.title}</Link>
              </h3>
              <div className="recommendation-price">{product.price}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
