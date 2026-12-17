import { Link } from 'react-router-dom';
import { Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export function Footer() {
  const { renderedTheme, toggleTheme } = useTheme();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <p className="brand-wordmark" style={{ textAlign: 'left', padding: 0, marginBottom: '1rem' }}>
              VELORA
            </p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', maxWidth: '30ch', lineHeight: 1.7, marginBottom: '1.25rem' }}>
              Architectural minimalism, natural fibres, and enduring silhouettes crafted for modern wardrobes.
            </p>
            <div className="grid gap-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
              <span className="inline-flex items-center gap-2"><MapPin size={13} aria-hidden="true" /> 114 Mercer Street, SoHo, New York</span>
              <span className="inline-flex items-center gap-2"><Mail size={13} aria-hidden="true" /> concierge@velora.studio</span>
              <span className="inline-flex items-center gap-2"><Phone size={13} aria-hidden="true" /> +1 (212) 555-0194</span>
            </div>
          </div>

          <div>
            <h2 className="footer-heading">Collections</h2>
            <ul className="footer-links">
              <li><Link to="/women">Women</Link></li>
              <li><Link to="/men">Men</Link></li>
              <li><Link to="/unisex">Unisex</Link></li>
              <li><Link to="/collections">Atelier &amp; Capsules</Link></li>
              <li><Link to="/shop">Shop All</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="footer-heading">Client Care</h2>
            <ul className="footer-links">
              <li><Link to="/track-order">Order Tracking</Link></li>
              <li><Link to="/faq">Shipping &amp; Returns FAQ</Link></li>
              <li><Link to="/policies">Store Policies</Link></li>
              <li><Link to="/contact">Contact &amp; Boutiques</Link></li>
              <li><Link to="/account">User Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="footer-heading">House &amp; Social</h2>
            <ul className="footer-links">
              <li><Link to="/about">Our Philosophy</Link></li>
              <li><Link to="/about#sustainability">Traceable Materials</Link></li>
              <li><a href="https://instagram.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5"><Instagram size={13} aria-hidden="true" /> Instagram</a></li>
              <li><a href="https://pinterest.com" target="_blank" rel="noreferrer">Pinterest Lookbook</a></li>
              <li>
                <button
                  type="button"
                  onClick={toggleTheme}
                  style={{ fontSize: '0.875rem', textDecoration: 'underline', textUnderlineOffset: '4px' }}
                >
                  Theme: {renderedTheme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} VELORA Atelier. All rights reserved.</p>
          <p>Complimentary shipping on orders over $250 &middot; Code VELORA10</p>
        </div>
      </div>
    </footer>
  );
}
