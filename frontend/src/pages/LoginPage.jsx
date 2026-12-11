import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header.jsx';
import MobileNav from '../components/MobileNav.jsx';
import MobileBottomNav from '../components/MobileBottomNav.jsx';
import Footer from '../components/Footer.jsx';
import { useAdmin } from '../admin/AdminContext.jsx';
import { api } from '../services/api.js';
import './AuthPage.css';

export default function LoginPage() {
  const { loginUser } = useAdmin();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Forgot password flow state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMsg, setForgotMsg] = useState('');
  const [forgotError, setForgotError] = useState('');

  const handleRequestResetToken = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setForgotLoading(true);
    setForgotError('');
    setForgotMsg('');
    try {
      const res = await api.auth.forgotPassword(forgotEmail.trim());
      if (res.success) {
        if (res.resetToken) {
          setResetToken(res.resetToken);
          setForgotMsg('Reset token generated! Enter your new password below.');
          setForgotStep(2);
        } else {
          setForgotMsg(res.message);
        }
      }
    } catch (err) {
      setForgotError(err.message || 'Failed to generate reset token.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetToken.trim() || !newPassword.trim()) return;
    setForgotLoading(true);
    setForgotError('');
    setForgotMsg('');
    try {
      const res = await api.auth.resetPassword(resetToken.trim(), newPassword);
      if (res.success) {
        setForgotMsg('Password reset successful! You can now log in.');
        setTimeout(() => {
          setShowForgotModal(false);
          setForgotStep(1);
          setForgotMsg('');
          setFormData(f => ({ ...f, email: forgotEmail }));
        }, 1500);
      }
    } catch (err) {
      setForgotError(err.message || 'Failed to reset password.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      await loginUser(formData.email, formData.password);
      setLoginSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 1000);
    } catch (err) {
      setErrorMessage(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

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
        {/* Animated gradient orb */}
        <div className="auth-orb auth-orb--1" />
        <div className="auth-orb auth-orb--2" />

        <div className="auth-container">
          {/* Left panel — branding */}
          <div className="auth-left">
            <div className="auth-left__inner">
              <img src="/images/logo.avif" alt="Gearnix" className="auth-logo" />
              <h1 className="auth-left__heading">
                Welcome <br />
                <span className="auth-left__heading--accent">Back</span>
              </h1>
              <p className="auth-left__sub">
                Sign in to access your cart, wishlist, orders and exclusive gaming deals.
              </p>
              <div className="auth-left__features">
                <div className="auth-feature-item">
                  <i className="fa-solid fa-bolt" />
                  <span>Exclusive gaming gear deals</span>
                </div>
                <div className="auth-feature-item">
                  <i className="fa-solid fa-heart" />
                  <span>Saved wishlist & favourites</span>
                </div>
                <div className="auth-feature-item">
                  <i className="fa-solid fa-truck-fast" />
                  <span>Track your orders anytime</span>
                </div>
                <div className="auth-feature-item">
                  <i className="fa-solid fa-shield-halved" />
                  <span>Secure Razorpay payments</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right panel — form */}
          <div className="auth-right">
            <div className="auth-card">
              <div className="auth-card__header">
                <h2 className="auth-card__title">Sign In</h2>
                <p className="auth-card__subtitle">Enter your credentials to continue</p>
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

              {loginSuccess && (
                <div 
                  className="auth-alert-success mb-3 p-3 rounded" 
                  style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid #10b981', color: '#34d399', fontSize: '13px' }}
                >
                  <i className="fa-solid fa-circle-check me-2" />
                  Sign-in successful! Redirecting to storefront...
                </div>
              )}

              <form className="auth-form" onSubmit={handleSubmit} id="login-form">
                <div className="auth-field">
                  <label htmlFor="login-email" className="auth-label">
                    Email Address
                  </label>
                  <div className="auth-input-wrap">
                    <i className="fa-solid fa-envelope auth-input-icon" />
                    <input
                      id="login-email"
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

                <div className="auth-field">
                  <div className="auth-label-row">
                    <label htmlFor="login-password" className="auth-label">
                      Password
                    </label>
                    <button
                      type="button"
                      className="auth-forgot"
                      style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                      onClick={() => {
                        setShowForgotModal(true);
                        setForgotStep(1);
                        setForgotError('');
                        setForgotMsg('');
                      }}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="auth-input-wrap">
                    <i className="fa-solid fa-lock auth-input-icon" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      className="auth-input"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password visibility"
                    >
                      <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
                    </button>
                  </div>
                </div>

                <button type="submit" className="auth-submit-btn" id="login-submit-btn" disabled={loading}>
                  {loading ? (
                    <span><i className="fa-solid fa-circle-notch fa-spin me-2" /> Authenticating...</span>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <i className="fa-solid fa-arrow-right" />
                    </>
                  )}
                </button>

                <div className="auth-divider">
                  <span>or continue with</span>
                </div>

                <div className="auth-social-row">
                  <button type="button" className="auth-social-btn" id="login-google-btn">
                    <i className="fa-brands fa-google" />
                    <span>Google</span>
                  </button>
                  <button type="button" className="auth-social-btn" id="login-github-btn">
                    <i className="fa-brands fa-github" />
                    <span>GitHub</span>
                  </button>
                </div>
              </form>

              <p className="auth-switch">
                Don&apos;t have an account?{' '}
                <Link to="/register" className="auth-switch__link">
                  Create one free
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Forgot & Reset Password Modal */}
      {showForgotModal && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 1050 }}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '1rem', overflow: 'hidden' }}>
              <div className="modal-header bg-dark text-white p-4 border-0">
                <h5 className="modal-title fw-bold">
                  <i className="fa-solid fa-key me-2 text-primary" />
                  {forgotStep === 1 ? 'Reset Your Password' : 'Set New Password'}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowForgotModal(false)}
                  aria-label="Close"
                />
              </div>

              <div className="modal-body p-4 bg-light">
                {forgotMsg && (
                  <div className="alert alert-success d-flex align-items-center gap-2 mb-3">
                    <i className="fa-solid fa-circle-check fs-5" />
                    <span>{forgotMsg}</span>
                  </div>
                )}
                {forgotError && (
                  <div className="alert alert-danger d-flex align-items-center gap-2 mb-3">
                    <i className="fa-solid fa-circle-exclamation fs-5" />
                    <span>{forgotError}</span>
                  </div>
                )}

                {forgotStep === 1 ? (
                  <form onSubmit={handleRequestResetToken}>
                    <p className="text-muted small mb-3">
                      Enter the email address registered with your Gearnix account. We will issue a secure reset token.
                    </p>
                    <div className="mb-3">
                      <label className="form-label fw-semibold">Email Address</label>
                      <input
                        type="email"
                        className="form-control"
                        required
                        placeholder="you@example.com"
                        value={forgotEmail}
                        onChange={e => setForgotEmail(e.target.value)}
                      />
                    </div>
                    <div className="d-flex justify-content-end gap-2 mt-4">
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setShowForgotModal(false)}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={forgotLoading}
                      >
                        {forgotLoading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                            Generating Token...
                          </>
                        ) : (
                          'Request Reset Token'
                        )}
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleResetPassword}>
                    <p className="text-muted small mb-3">
                      Enter your reset token and your new account password (at least 6 characters).
                    </p>
                    <div className="mb-3">
                      <label className="form-label fw-semibold">Reset Token</label>
                      <input
                        type="text"
                        className="form-control font-monospace"
                        required
                        placeholder="Paste reset token here"
                        value={resetToken}
                        onChange={e => setResetToken(e.target.value)}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-semibold">New Password</label>
                      <input
                        type="password"
                        className="form-control"
                        required
                        minLength={6}
                        placeholder="At least 6 characters"
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                      />
                    </div>
                    <div className="d-flex justify-content-end gap-2 mt-4">
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setForgotStep(1)}
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        className="btn btn-success"
                        disabled={forgotLoading}
                      >
                        {forgotLoading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                            Updating Password...
                          </>
                        ) : (
                          'Reset Password Now'
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
