import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header.jsx';
import MobileNav from '../components/MobileNav.jsx';
import MobileBottomNav from '../components/MobileBottomNav.jsx';
import Footer from '../components/Footer.jsx';
import { useAdmin } from '../admin/AdminContext.jsx';
import './AuthPage.css';

export default function RegisterPage() {
  const { registerUser } = useAdmin();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [registeredSuccess, setRegisteredSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Passwords do not match!');
      return;
    }
    
    setErrorMessage('');
    setLoading(true);

    try {
      await registerUser({
        name: `${formData.firstName} ${formData.lastName}`.trim() || formData.firstName || 'Gamer',
        email: formData.email,
        password: formData.password
      });

      setRegisteredSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 1200);
    } catch (err) {
      setErrorMessage(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrength = (password) => {
    if (!password) return { label: '', level: 0 };
    if (password.length < 6) return { label: 'Weak', level: 1 };
    if (password.length < 10) return { label: 'Fair', level: 2 };
    if (/[A-Z]/.test(password) && /[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password))
      return { label: 'Strong', level: 4 };
    return { label: 'Good', level: 3 };
  };

  const strength = getPasswordStrength(formData.password);

  return (
    <>
      <div
        id="shopify-section-sections--header"
        className="shopify-section shopify-section-group-header-group"
      >
        <Header />
        <MobileNav />
      </div>
      <MobileBottomNav />

      <main className="auth-main">
        <div className="auth-orb auth-orb--1" />
        <div className="auth-orb auth-orb--2" />

        <div className="auth-container auth-container--register">
          {/* Left panel — branding */}
          <div className="auth-left">
            <div className="auth-left__inner">
              <img src="/images/logo.avif" alt="Gearnix" className="auth-logo" />
              <h1 className="auth-left__heading">
                Join the <br />
                <span className="auth-left__heading--accent">Arena</span>
              </h1>
              <p className="auth-left__sub">
                Create your Gearnix account and level up your gaming setup today.
              </p>
              <div className="auth-left__features">
                <div className="auth-feature-item">
                  <i className="fa-solid fa-tag" />
                  <span>Member-only discounts</span>
                </div>
                <div className="auth-feature-item">
                  <i className="fa-solid fa-heart" />
                  <span>Save to wishlist</span>
                </div>
                <div className="auth-feature-item">
                  <i className="fa-solid fa-box-open" />
                  <span>Easy order tracking</span>
                </div>
                <div className="auth-feature-item">
                  <i className="fa-solid fa-shield-halved" />
                  <span>100% secure checkout</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right panel — form */}
          <div className="auth-right">
            <div className="auth-card">
              <div className="auth-card__header">
                <h2 className="auth-card__title">Create Account</h2>
                <p className="auth-card__subtitle">Fill in the details below to get started</p>
              </div>

              {errorMessage && (
                <div 
                  className="auth-alert-error mb-3 p-3 rounded" 
                  style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#f87171', fontSize: '13px' }}
                >
                  <i className="fa-solid fa-circle-exclamation me-2" />
                  {errorMessage}
                </div>
              )}

              {registeredSuccess && (
                <div 
                  className="auth-alert-success mb-3 p-3 rounded" 
                  style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid #10b981', color: '#34d399', fontSize: '13px' }}
                >
                  <i className="fa-solid fa-circle-check me-2" />
                  Account created successfully! Redirecting to storefront...
                </div>
              )}

              <form className="auth-form" onSubmit={handleSubmit} id="register-form">
                {/* Name row */}
                <div className="auth-row-2col">
                  <div className="auth-field">
                    <label htmlFor="reg-firstname" className="auth-label">
                      First Name
                    </label>
                    <div className="auth-input-wrap">
                      <i className="fa-solid fa-user auth-input-icon" />
                      <input
                        id="reg-firstname"
                        type="text"
                        name="firstName"
                        className="auth-input"
                        placeholder="John"
                        value={formData.firstName}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="auth-field">
                    <label htmlFor="reg-lastname" className="auth-label">
                      Last Name
                    </label>
                    <div className="auth-input-wrap">
                      <i className="fa-solid fa-user auth-input-icon" />
                      <input
                        id="reg-lastname"
                        type="text"
                        name="lastName"
                        className="auth-input"
                        placeholder="Doe"
                        value={formData.lastName}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Email */}
                <div className="auth-field">
                  <label htmlFor="reg-email" className="auth-label">
                    Email Address
                  </label>
                  <div className="auth-input-wrap">
                    <i className="fa-solid fa-envelope auth-input-icon" />
                    <input
                      id="reg-email"
                      type="email"
                      name="email"
                      className="auth-input"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="auth-field">
                  <label htmlFor="reg-password" className="auth-label">
                    Password
                  </label>
                  <div className="auth-input-wrap">
                    <i className="fa-solid fa-lock auth-input-icon" />
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      className="auth-input"
                      placeholder="Min. 8 characters"
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password"
                    >
                      <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
                    </button>
                  </div>
                  {/* Strength bar */}
                  {formData.password && (
                    <div className="auth-strength">
                      <div className="auth-strength__bars">
                        {[1, 2, 3, 4].map((lvl) => (
                          <div
                            key={lvl}
                            className={`auth-strength__bar ${strength.level >= lvl ? `auth-strength__bar--${strength.label.toLowerCase()}` : ''}`}
                          />
                        ))}
                      </div>
                      <span className={`auth-strength__label auth-strength__label--${strength.label.toLowerCase()}`}>
                        {strength.label}
                      </span>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="auth-field">
                  <label htmlFor="reg-confirm" className="auth-label">
                    Confirm Password
                  </label>
                  <div className="auth-input-wrap">
                    <i className="fa-solid fa-lock auth-input-icon" />
                    <input
                      id="reg-confirm"
                      type={showConfirm ? 'text' : 'password'}
                      name="confirmPassword"
                      className="auth-input"
                      placeholder="Re-enter password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      onClick={() => setShowConfirm(!showConfirm)}
                      aria-label="Toggle confirm password"
                    >
                      <i className={`fa-solid ${showConfirm ? 'fa-eye-slash' : 'fa-eye'}`} />
                    </button>
                  </div>
                  {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                    <span className="auth-match-error">
                      <i className="fa-solid fa-circle-exclamation" /> Passwords do not match
                    </span>
                  )}
                  {formData.confirmPassword && formData.password === formData.confirmPassword && (
                    <span className="auth-match-ok">
                      <i className="fa-solid fa-circle-check" /> Passwords match
                    </span>
                  )}
                </div>

                {/* Terms */}
                <div className="auth-terms">
                  <input type="checkbox" id="reg-terms" className="auth-checkbox" required />
                  <label htmlFor="reg-terms">
                    I agree to the{' '}
                    <Link to="/pages/about" className="auth-link" target="_blank" rel="noopener noreferrer">
                      Terms & Conditions
                    </Link>{' '}
                    and{' '}
                    <Link to="/pages/contact" className="auth-link" target="_blank" rel="noopener noreferrer">
                      Privacy Policy
                    </Link>
                  </label>
                </div>

                <button type="submit" className="auth-submit-btn" id="register-submit-btn" disabled={loading}>
                  {loading ? (
                    <span><i className="fa-solid fa-circle-notch fa-spin me-2" /> Creating Account...</span>
                  ) : (
                    <>
                      <span>Create Account</span>
                      <i className="fa-solid fa-arrow-right" />
                    </>
                  )}
                </button>
              </form>

              <p className="auth-switch">
                Already have an account?{' '}
                <Link to="/login" className="auth-switch__link">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
