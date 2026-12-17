import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FAQ_ITEMS } from '../data/siteData';
import { useStore } from '../context/StoreContext';

export function AboutPage() {
  useEffect(() => {
    document.title = 'About | VELORA';
  }, []);

  return (
    <div className="container page-section">
      <div style={{ maxWidth: '720px', marginBottom: '3.5rem' }}>
        <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>House of VELORA</p>
        <h1 className="display-title" style={{ marginBottom: '1.5rem' }}>
          Restraint as a Form of Luxury.
        </h1>
        <p style={{ fontSize: '1.0625rem', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
          Founded on the conviction that enduring style requires neither excess nor ornament, VELORA creates architectural garments rooted in proportion, tactile natural fibres, and quiet permanence.
        </p>
      </div>

      <div style={{ aspectRatio: '16 / 9', overflow: 'hidden', backgroundColor: 'var(--bg-secondary)', marginBottom: '4rem' }}>
        <img
          src="/images/hero-editorial.jpg"
          alt="VELORA architectural atelier aesthetic"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>

      <div
        id="sustainability"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '2.5rem',
          paddingTop: '2.5rem',
          borderTop: '1px solid var(--border-subtle)',
        }}
      >
        <div>
          <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>01 / Materials</p>
          <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>Traceable Natural Fibres</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.75 }}>
            100% RWS-certified virgin wool, GOTS organic cotton poplin, Grade-A cashmere, and European flax linen milled with closed-loop water stewardship.
          </p>
        </div>
        <div>
          <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>02 / Craft</p>
          <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>Milan &amp; Porto Ateliers</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.75 }}>
            Each coat and tailored jacket is produced in small batches by family-owned European workshops specializing in hand-finished double-faced seams.
          </p>
        </div>
        <div>
          <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>03 / Longevity</p>
          <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>Lifetime Garment Care</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.75 }}>
            We offer complimentary button replacement and seam repairs across all flagship boutiques to extend the life of every VELORA piece.
          </p>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { showToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = 'Contact | VELORA';
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    showToast('Your inquiry has been received by VELORA Concierge.');
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="container page-section">
      <div style={{ marginBottom: '3rem' }}>
        <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>Client Concierge</p>
        <h1 className="page-title">Contact &amp; Boutiques</h1>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
          gap: 'clamp(2rem, 5vw, 4.5rem)',
        }}
      >
        <div>
          {sent ? (
            <div style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}>
              <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>Thank You</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                Our client services team will respond within one business day.
              </p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSent(false)}>
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="contact-name">Full Name</label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  autoComplete="name"
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <span className="error-msg">Please enter your name.</span>
              </div>

              <div className="field">
                <label htmlFor="contact-email">Email Address</label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  autoComplete="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <span className="error-msg">Please enter a valid email address.</span>
              </div>

              <div className="field">
                <label htmlFor="contact-msg">Message</label>
                <textarea
                  id="contact-msg"
                  required
                  className="textarea"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Sizing advice, order inquiry, or private appointment..."
                />
                <span className="error-msg">Please enter a message.</span>
              </div>

              <button type="submit" className="btn btn-primary">Send Message</button>
            </form>
          )}
        </div>

        <div style={{ display: 'grid', gap: '2rem', alignContent: 'start' }}>
          <div style={{ paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
            <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>New York Flagship</p>
            <p style={{ fontWeight: 500, marginBottom: '0.25rem' }}>114 Mercer Street, SoHo</p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Mon–Sat 10:00–19:00 &middot; Sun 11:00–18:00</p>
          </div>
          <div style={{ paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
            <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>Paris Atelier</p>
            <p style={{ fontWeight: 500, marginBottom: '0.25rem' }}>28 Rue Charlot, Le Marais</p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Mon–Sat 10:30–19:30</p>
          </div>
          <div>
            <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>Direct Concierge</p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>concierge@velora.studio &middot; +1 (212) 555-0194</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FaqPage() {
  useEffect(() => {
    document.title = 'FAQ | VELORA';
  }, []);

  return (
    <div className="container page-section" style={{ maxWidth: '820px' }}>
      <div style={{ marginBottom: '3rem' }}>
        <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>Client Information</p>
        <h1 className="page-title">Frequently Asked Questions</h1>
      </div>

      <div style={{ display: 'grid', gap: '0.5rem' }}>
        {FAQ_ITEMS.map((item, idx) => (
          <details
            key={idx}
            open={idx === 0}
            style={{ borderBottom: '1px solid var(--border-subtle)', paddingBlock: '1rem' }}
          >
            <summary style={{ cursor: 'pointer', fontSize: '1.0625rem', fontWeight: 500, paddingBlock: '0.25rem' }}>
              <span className="eyebrow" style={{ display: 'block', marginBottom: '0.25rem' }}>{item.category}</span>
              {item.question}
            </summary>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.75rem', lineHeight: 1.75 }}>
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}

export function PoliciesPage() {
  useEffect(() => {
    document.title = 'Store Policies | VELORA';
  }, []);

  return (
    <div className="container page-section" style={{ maxWidth: '820px' }}>
      <div style={{ marginBottom: '3rem' }}>
        <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>Legal &amp; Client Care</p>
        <h1 className="page-title">Store Policies</h1>
      </div>

      <div style={{ display: 'grid', gap: '2.5rem' }}>
        <section id="shipping" style={{ paddingBottom: '2rem', borderBottom: '1px solid var(--border-subtle)' }}>
          <h2 className="section-title mb-3">Shipping Policy</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75 }}>
            Complimentary standard courier delivery (3–5 business days) is included on orders over $250. Express Atelier delivery (1–2 business days) is available at checkout for $25. Orders placed before 14:00 CET dispatch the same business day.
          </p>
        </section>

        <section id="returns" style={{ paddingBottom: '2rem', borderBottom: '1px solid var(--border-subtle)' }}>
          <h2 className="section-title mb-3">Returns &amp; Exchanges</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75 }}>
            Unworn garments with original tags and garment bags may be returned or exchanged within 30 days of delivery. Refunds are issued to the original payment method within 3–5 business days of inspection.
          </p>
        </section>

        <section id="privacy" style={{ paddingBottom: '2rem', borderBottom: '1px solid var(--border-subtle)' }}>
          <h2 className="section-title mb-3">Privacy Policy</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75 }}>
            VELORA collects only the personal information required to process orders, manage your Atelier account, and deliver requested client communications. Passwords are encrypted and never stored in plain text.
          </p>
        </section>

        <section id="terms">
          <h2 className="section-title mb-3">Terms of Service</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75 }}>
            All prices are listed in USD. Atelier releases are subject to live inventory availability. By placing an order, you agree to our verified checkout and delivery terms.
          </p>
        </section>
      </div>
    </div>
  );
}

export function ForbiddenPage() {
  useEffect(() => {
    document.title = '403 Unauthorized | VELORA';
  }, []);

  return (
    <div className="container page-section" style={{ textAlign: 'center', paddingBlock: 'clamp(5rem, 12vw, 9rem)' }}>
      <p className="eyebrow" style={{ marginBottom: '0.75rem' }}>403</p>
      <h1 className="display-title" style={{ marginBottom: '1.25rem' }}>Access Denied</h1>
      <p style={{ color: 'var(--text-secondary)', maxWidth: '44ch', marginInline: 'auto', marginBottom: '2.25rem' }}>
        You do not have administrator privileges to view this page.
      </p>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to="/account" className="btn btn-primary">My Dashboard</Link>
        <Link to="/" className="btn btn-secondary">Return Home</Link>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page Not Found | VELORA';
  }, []);

  return (
    <div className="container page-section" style={{ textAlign: 'center', paddingBlock: 'clamp(5rem, 12vw, 9rem)' }}>
      <p className="eyebrow" style={{ marginBottom: '0.75rem' }}>404</p>
      <h1 className="display-title" style={{ marginBottom: '1.25rem' }}>Page Not Found</h1>
      <p style={{ color: 'var(--text-secondary)', maxWidth: '40ch', marginInline: 'auto', marginBottom: '2.25rem' }}>
        The page you requested has moved or is no longer part of this season&apos;s archive.
      </p>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to="/" className="btn btn-primary">Return Home</Link>
        <Link to="/shop" className="btn btn-secondary">Shop Collection</Link>
      </div>
    </div>
  );
}
