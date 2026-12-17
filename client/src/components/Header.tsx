import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Heart, LogOut, Menu, Moon, Search, Shield, ShoppingBag, Sun, User, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../context/StoreContext';
import { EDITORIAL_EASE } from './Motion';

const AUTH_NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/women', label: 'Women' },
  { to: '/men', label: 'Men' },
  { to: '/unisex', label: 'Unisex' },
  { to: '/collections', label: 'Collections' },
  { to: '/shop', label: 'Shop' },
];

const PUBLIC_NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/collections', label: 'Collections' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Header() {
  const { renderedTheme, toggleTheme } = useTheme();
  const { cartCount, wishlist, user, openCartDrawer, logout } = useStore();
  const navigate = useNavigate();
  const mobileDialogRef = useRef<HTMLDialogElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const dialog = mobileDialogRef.current;
    if (!dialog) return;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) dialog.close();
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      return () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }
  }, []);

  const openMobileMenu = () => mobileDialogRef.current?.showModal();
  const closeMobileMenu = () => mobileDialogRef.current?.close();
  const leftLinks = user ? AUTH_NAV_LINKS : PUBLIC_NAV_LINKS;

  return (
    <>
      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <a href="#main-content" className="skip-link visually-hidden">
          Skip to main content
        </a>

        <div className="container header-inner">
          {/* Left Navigation (Desktop) & Menu Button (Mobile) */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <button
              type="button"
              className="icon-btn hide-desktop"
              aria-label="Open navigation menu"
              onClick={openMobileMenu}
            >
              <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>

            <nav aria-label="Primary" className="header-nav hide-mobile">
              {leftLinks.map((link) => (
                <NavLink key={link.to} to={link.to} className="header-link">
                  {link.label}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Center Brand Wordmark */}
          <Link to="/" className="brand-wordmark" aria-label="VELORA Home">
            VELORA
          </Link>

          {/* Right Utility Actions */}
          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={renderedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {renderedTheme === 'dark' ? (
                <Sun size={18} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Moon size={18} strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>

            {user ? (
              <>
                <Link to="/search" className="icon-btn" aria-label="Search catalog">
                  <Search size={18} strokeWidth={1.5} aria-hidden="true" />
                </Link>

                {/* Animated Account Dropdown */}
                <div ref={dropdownRef} className="relative hide-mobile">
                  <button
                    type="button"
                    className="icon-btn"
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    onClick={() => setMenuOpen((v) => !v)}
                    style={{ paddingInline: '0.625rem', gap: '0.375rem', fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}
                  >
                    <User size={16} strokeWidth={1.5} aria-hidden="true" />
                    <span className="max-w-[90px] truncate">{user.name.split(' ')[0]}</span>
                    <ChevronDown size={13} aria-hidden="true" style={{ transform: menuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 180ms ease' }} />
                  </button>

                  <AnimatePresence>
                    {menuOpen && (
                      <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                        style={{
                          position: 'absolute',
                          right: 0,
                          top: 'calc(100% + 0.5rem)',
                          minWidth: '220px',
                          backgroundColor: 'var(--bg-elevated)',
                          border: '1px solid var(--border-subtle)',
                          boxShadow: 'var(--shadow-card)',
                          padding: '0.5rem',
                          zIndex: 150,
                        }}
                      >
                        <div style={{ padding: '0.5rem 0.75rem 0.625rem', borderBottom: '1px solid var(--border-subtle)', marginBottom: '0.375rem' }}>
                          <p style={{ fontSize: '0.8125rem', fontWeight: 500 }}>{user.name}</p>
                          <p className="eyebrow" style={{ fontSize: '0.625rem' }}>{user.role}</p>
                        </div>

                        <Link
                          role="menuitem"
                          to="/account"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm hover:opacity-70"
                        >
                          <User size={14} aria-hidden="true" /> User Dashboard
                        </Link>

                        {user.role === 'ADMIN' && (
                          <Link
                            role="menuitem"
                            to="/admin"
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-sm hover:opacity-70"
                          >
                            <Shield size={14} aria-hidden="true" /> Admin Dashboard
                          </Link>
                        )}

                        <button
                          type="button"
                          role="menuitem"
                          onClick={async () => {
                            setMenuOpen(false);
                            await logout();
                            navigate('/');
                          }}
                          className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm hover:opacity-70"
                          style={{ color: 'var(--danger)' }}
                        >
                          <LogOut size={14} aria-hidden="true" /> Sign Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <Link to="/wishlist" className="icon-btn" aria-label={`Wishlist (${wishlist.length} items)`}>
                  <Heart size={18} strokeWidth={1.5} aria-hidden="true" />
                  {wishlist.length > 0 && <span className="badge-count">{wishlist.length}</span>}
                </Link>

                <button
                  type="button"
                  className="icon-btn"
                  onClick={openCartDrawer}
                  aria-label={`Shopping bag (${cartCount} items)`}
                >
                  <ShoppingBag size={18} strokeWidth={1.5} aria-hidden="true" />
                  {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
                </button>
              </>
            ) : (
              <div className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <Link to="/login" className="header-link">
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm" style={{ minHeight: '36px', padding: '0.375rem 1rem' }}>
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <dialog
        ref={mobileDialogRef}
        className="mobile-nav-dialog"
        aria-labelledby="mobile-nav-title"
        closedby="any"
      >
        <div className="mobile-nav-header">
          <h1 id="mobile-nav-title" className="brand-wordmark" style={{ fontSize: '1.35rem', textAlign: 'left', padding: 0 }}>
            VELORA
          </h1>
          <button type="button" className="icon-btn" onClick={closeMobileMenu} aria-label="Close navigation menu">
            <X size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mobile Primary">
          <ul className="mobile-nav-list">
            {leftLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="mobile-nav-link" onClick={closeMobileMenu}>
                  {link.label}
                </Link>
              </li>
            ))}
            {user ? (
              <>
                <li>
                  <Link
                    to={user.role === 'ADMIN' ? '/admin' : '/account'}
                    className="mobile-nav-link"
                    onClick={closeMobileMenu}
                  >
                    {user.role === 'ADMIN' ? 'Admin Dashboard' : 'My Dashboard'}
                  </Link>
                </li>
                <li>
                  <Link to="/track-order" className="mobile-nav-link" onClick={closeMobileMenu}>
                    Track Order
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    className="mobile-nav-link w-full text-left"
                    style={{ color: 'var(--danger)' }}
                    onClick={async () => {
                      closeMobileMenu();
                      await logout();
                      navigate('/');
                    }}
                  >
                    Sign Out
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/login" className="mobile-nav-link" onClick={closeMobileMenu}>
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="mobile-nav-link" onClick={closeMobileMenu}>
                    Sign Up
                  </Link>
                </li>
              </>
            )}
            <li>
              <Link to="/about" className="mobile-nav-link" onClick={closeMobileMenu}>
                About
              </Link>
            </li>
            <li>
              <Link to="/contact" className="mobile-nav-link" onClick={closeMobileMenu}>
                Contact
              </Link>
            </li>
            <li>
              <Link to="/faq" className="mobile-nav-link" onClick={closeMobileMenu}>
                FAQ
              </Link>
            </li>
          </ul>
        </nav>
      </dialog>
    </>
  );
}
