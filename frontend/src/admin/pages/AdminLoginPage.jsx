import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAdmin } from '../AdminContext.jsx';
import './AdminLoginPage.css';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginAdmin } = useAdmin();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      await loginAdmin(email, password);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid credentials or server error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-wrapper">
      <div className="login-orb login-orb--1" />
      <div className="login-orb login-orb--2" />

      <div className="admin-login-box">
        <div className="login-header text-center">
          <div className="login-logo-wrap">
            <i className="fa-solid fa-gamepad login-logo-icon"></i>
          </div>
          <h1 className="login-title">GEARNIX CONTROL HUB</h1>
          <p className="login-subtitle">Administrative Access & Storefront Management</p>
        </div>

        {error && (
          <div className="login-error-alert">
            <i className="fa-solid fa-circle-exclamation"></i>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="admin-login-form">
          <div className="admin-form-group">
            <label htmlFor="admin-email">Admin Email</label>
            <div className="admin-input-wrap">
              <i className="fa-regular fa-envelope"></i>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@gearnix.com"
                required
              />
            </div>
          </div>

          <div className="admin-form-group">
            <label htmlFor="admin-pass">Access Key / Password</label>
            <div className="admin-input-wrap">
              <i className="fa-solid fa-lock"></i>
              <input
                id="admin-pass"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                className="btn-toggle-pass"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                <i className={showPassword ? "fa-regular fa-eye-slash" : "fa-regular fa-eye"}></i>
              </button>
            </div>
          </div>

          <div className="admin-form-meta">
            <label className="admin-checkbox">
              <input type="checkbox" defaultChecked />
              <span className="chk"></span>
              Remember this station
            </label>
            <span className="demo-credentials-badge">Demo Key Filled</span>
          </div>

          <button type="submit" className="btn-admin-submit" disabled={loading}>
            {loading ? (
              <span><i className="fa-solid fa-circle-notch fa-spin me-2"></i> Authenticating...</span>
            ) : (
              <span>Authorize & Enter <i className="fa-solid fa-arrow-right ms-2"></i></span>
            )}
          </button>
        </form>

        <div className="login-footer text-center">
          <Link to="/" className="back-store-link">
            <i className="fa-solid fa-arrow-left me-2"></i> Return to Public Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
