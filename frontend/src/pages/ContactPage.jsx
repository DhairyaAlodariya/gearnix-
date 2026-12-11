import { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import MobileNav from '../components/MobileNav.jsx';
import MobileBottomNav from '../components/MobileBottomNav.jsx';
import Footer from '../components/Footer.jsx';
import './ContactPage.css';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSentSuccess(true);
    setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    setTimeout(() => setSentSuccess(false), 5000);
  };

  return (
    <>
      <div id="shopify-section-sections--header" className="shopify-section shopify-section-group-header-group">
        <Header />
        <MobileNav />
      </div>
      <MobileBottomNav />

      <main className="contact-page-main">
        <section className="contact-hero-banner text-center">
          <div className="container">
            <h1 className="contact-hero-title">Contact Us</h1>
            <p className="contact-hero-sub">
              Have questions about hardware specifications, orders, or tournament sponsorships? Our support squad is here 24/7.
            </p>
            <div className="contact-breadcrumb">
              <Link to="/">Home</Link>
              <span className="sep">•</span>
              <span>Contact Us</span>
            </div>
          </div>
        </section>

        <div className="container contact-body-wrap">
          {/* Contact Information Cards */}
          <div className="row contact-cards-row">
            <div className="col-12 col-md-4 mb-4">
              <div className="contact-info-card">
                <div className="info-icon">
                  <i className="fa-solid fa-location-dot"></i>
                </div>
                <h3>Gearnix Esports HQ</h3>
                <p>124 Cyber Avenue, Silicon Heights, Suite 500, Mumbai, India</p>
                <span className="info-sub">Open Mon - Sat: 9:00 AM - 8:00 PM</span>
              </div>
            </div>

            <div className="col-12 col-md-4 mb-4">
              <div className="contact-info-card">
                <div className="info-icon">
                  <i className="fa-solid fa-envelope"></i>
                </div>
                <h3>Direct Email Support</h3>
                <p><a href="mailto:support@gearnix.com">support@gearnix.com</a></p>
                <p><a href="mailto:orders@gearnix.com">orders@gearnix.com</a></p>
                <span className="info-sub">Average response time: 2 hours</span>
              </div>
            </div>

            <div className="col-12 col-md-4 mb-4">
              <div className="contact-info-card">
                <div className="info-icon">
                  <i className="fa-solid fa-phone-volume"></i>
                </div>
                <h3>Toll-Free Gamer Line</h3>
                <p><a href="tel:+918004327649">+91 (800) 432-GEAR</a></p>
                <p><a href="tel:+912245678900">+91 22 4567 8900</a></p>
                <span className="info-sub">24/7 Live Hardware Assistance</span>
              </div>
            </div>
          </div>

          {/* Contact Form & Map / Guarantee Section */}
          <div className="contact-form-layout">
            <div className="contact-form-col">
              <div className="contact-form-card">
                <h2>Send Us A Message</h2>
                <p className="form-lead">Fill in the details below and a gear specialist will get back to you shortly.</p>

                {sentSuccess && (
                  <div className="alert-message-success">
                    <i className="fa-solid fa-circle-check"></i>
                    <span>Thank you! Your message has been sent successfully. We will reply within 24 hours.</span>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="field-label">Your Name *</label>
                      <input 
                        type="text" 
                        name="name" 
                        value={formData.name} 
                        onChange={handleChange}
                        required 
                        placeholder="e.g. Dhairya Alodariya"
                        className="contact-input"
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="field-label">Email Address *</label>
                      <input 
                        type="email" 
                        name="email" 
                        value={formData.email} 
                        onChange={handleChange}
                        required 
                        placeholder="e.g. gamer@example.com"
                        className="contact-input"
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="field-label">Phone Number</label>
                      <input 
                        type="tel" 
                        name="phone" 
                        value={formData.phone} 
                        onChange={handleChange}
                        placeholder="+91 98765 43210"
                        className="contact-input"
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="field-label">Subject</label>
                      <input 
                        type="text" 
                        name="subject" 
                        value={formData.subject} 
                        onChange={handleChange}
                        placeholder="Hardware Inquiry / Order Status"
                        className="contact-input"
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="field-label">Message *</label>
                    <textarea 
                      rows="5" 
                      name="message" 
                      value={formData.message} 
                      onChange={handleChange}
                      required 
                      placeholder="Tell us what you need help with..."
                      className="contact-input"
                    ></textarea>
                  </div>

                  <button type="submit" className="btn-send-message">
                    <i className="fa-solid fa-paper-plane" style={{ marginRight: '8px' }}></i>
                    Send Inquiry
                  </button>
                </form>
              </div>
            </div>

            <div className="contact-sidebar-col">
              <div className="contact-faq-card">
                <h3>Frequently Asked Questions</h3>
                <div className="faq-item">
                  <h4>How long does delivery take?</h4>
                  <p>Orders are dispatched within 24 hours. Standard domestic delivery takes 3 to 5 business days.</p>
                </div>
                <div className="faq-item">
                  <h4>How does the 2-Year Warranty work?</h4>
                  <p>All mice, keyboards, and headsets include official hardware replacement warranty covering switch or sensor defects.</p>
                </div>
                <div className="faq-item">
                  <h4>What payment methods are supported?</h4>
                  <p>We support Razorpay Checkout with UPI (GPay, PhonePe, Paytm), Credit &amp; Debit cards, Netbanking, and COD.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
