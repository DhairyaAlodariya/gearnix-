import { Link } from 'react-router-dom';
import './NotFoundPage.css';

export default function NotFoundPage() {
  return (
    <main className="notfound-main">
      <div className="notfound-orb notfound-orb--1" />
      <div className="notfound-orb notfound-orb--2" />
      <div className="notfound-content">
        <div className="notfound-code">404</div>
        <h1 className="notfound-title">Page Not Found</h1>
        <p className="notfound-sub">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link to="/" className="notfound-btn" id="notfound-home-btn">
          <i className="fa-solid fa-house" />
          Back to Home
        </Link>
      </div>
    </main>
  );
}
