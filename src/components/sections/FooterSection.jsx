import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import emailjs from '@emailjs/browser';
import { SITE_CONFIG } from '../../config/siteConfig';
import { FooterAuroraCanvas } from '../scene/FooterAuroraCanvas';

function SocialGlyph({ id }) {
  switch (id) {
    case 'github':
      return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect x="2" y="9" width="4" height="12" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    default:
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
          <polyline points="22,6 12,13 2,6" />
        </svg>
      );
  }
}

/**
 * Contact & collaboration footer featuring EmailJS direct dispatch modal,
 * resume download CTA, location details, GitHub/LinkedIn/Mail pills, and GLSL aurora.
 */
export function FooterSection({ reducedMotion }) {
  const footerRef = useRef(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const {
    headingPrefix,
    headingAccent,
    availability,
    email,
    sendEmailLabel,
    resumeLabel,
    resumeUrl,
    locationLabel,
    city,
    region,
    socialsLabel,
    socials,
  } = SITE_CONFIG.contact;

  useEffect(() => {
    if (!isModalOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.__lenis?.stop?.();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.__lenis?.start?.();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isModalOpen]);

  const handleOpenModal = () => {
    setStatus('idle');
    setErrorMessage('');
    setIsModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMessage('');

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      setStatus('error');
      setErrorMessage(
        `EmailJS keys are not configured in .env. Reach out directly at ${email}.`
      );
      return;
    }

    try {
      await emailjs.send(
        serviceId,
        templateId,
        {
          from_name: formData.name,
          from_email: formData.email,
          message: formData.message,
        },
        publicKey
      );
      setStatus('success');
      setFormData({ name: '', email: '', message: '' });
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        err?.text || `Unable to dispatch via EmailJS. You can email ${email} directly.`
      );
    }
  };

  return (
    <footer id="contact" ref={footerRef} className="site-footer" aria-labelledby="footer-heading">
      <FooterAuroraCanvas footerRef={footerRef} reducedMotion={reducedMotion} />

      <div className="footer-content">
        <h2 id="footer-heading" className="footer-big">
          {headingPrefix}
          <br />
          <span>{headingAccent}</span>
        </h2>

        <p className="footer-availability">{availability}</p>

        <div className="footer-cta-row">
          <button
            type="button"
            onClick={handleOpenModal}
            className="footer-cta-btn"
          >
            <span>{sendEmailLabel}</span>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="7" y1="17" x2="17" y2="7" />
              <polyline points="7 7 17 7 17 17" />
            </svg>
          </button>

          <a
            href={resumeUrl}
            download={SITE_CONFIG.hero.resumeFilename}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-resume-btn"
          >
            <span>{resumeLabel}</span>
            <svg
              className="download-cv-icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          </a>
        </div>

        <div className="footer-grid">
          <div className="footer-location">
            <div className="footer-meta-label">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="10" r="3" />
                <path d="M12 2a8 8 0 0 1 8 8c0 5.25-8 13-8 13S4 15.25 4 10a8 8 0 0 1 8-8z" />
              </svg>
              <span>{locationLabel}</span>
            </div>
            <p className="footer-location-city">{city}</p>
            <p className="footer-location-country">{region}</p>
          </div>

          <div className="footer-socials">
            <div className="footer-meta-label">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 2H3v16h5l4 4 4-4h5V2z" />
              </svg>
              <span>{socialsLabel}</span>
            </div>
            <div className="footer-pill-row">
              {socials.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  className="social-pill"
                  aria-label={item.label}
                >
                  <SocialGlyph id={item.id} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <p className="footer-colophon">{SITE_CONFIG.brand.copyright}</p>
      </div>

      {isModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="contact-modal-backdrop"
            onClick={() => setIsModalOpen(false)}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-modal-title"
          >
            <div
              className="contact-modal-card"
              onClick={(e) => e.stopPropagation()}
              data-lenis-prevent
            >
              <div className="contact-modal-top">
                <div>
                  <span className="contact-modal-badge">Direct Dispatch</span>
                  <h3 id="contact-modal-title" className="contact-modal-title">
                    Send a Message
                  </h3>
                  <p className="contact-modal-sub">
                    Deliver an email straight to {email}.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="contact-modal-close"
                  aria-label="Close contact dialog"
                >
                  ×
                </button>
              </div>

              {status === 'success' ? (
                <div className="contact-modal-success">
                  <h4>Message Delivered!</h4>
                  <p>
                    Thank you for reaching out. Your message was sent directly to {email}.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="footer-cta-btn"
                    style={{ marginBottom: 0 }}
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="contact-modal-form">
                  <div className="contact-field">
                    <label htmlFor="modal-name">Your Name</label>
                    <input
                      id="modal-name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Alex Rivera"
                      disabled={status === 'sending'}
                    />
                  </div>

                  <div className="contact-field">
                    <label htmlFor="modal-email">Your Email</label>
                    <input
                      id="modal-email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="e.g. alex@company.com"
                      disabled={status === 'sending'}
                    />
                  </div>

                  <div className="contact-field">
                    <label htmlFor="modal-message">Message</label>
                    <textarea
                      id="modal-message"
                      name="message"
                      rows={4}
                      required
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Tell me about your project, role, or idea..."
                      disabled={status === 'sending'}
                    />
                  </div>

                  {status === 'error' && (
                    <div className="contact-modal-error">
                      <span>{errorMessage}</span>
                      <a href={`mailto:${email}`} className="contact-mailto-link">
                        Open mail app →
                      </a>
                    </div>
                  )}

                  <div className="contact-modal-actions">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="contact-cancel-btn"
                      disabled={status === 'sending'}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="contact-submit-btn"
                      disabled={status === 'sending'}
                    >
                      {status === 'sending' ? 'Sending...' : 'Send Email'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>,
          document.body
        )}
    </footer>
  );
}
