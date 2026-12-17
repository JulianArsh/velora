import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { ProductCard, ProductCardSkeleton } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { EDITORIAL_EASE, RevealSection, StaggerGrid, StaggerItem } from '../components/Motion';

const ATELIER_PILLARS = [
  {
    icon: Layers,
    eyebrow: '01 / Materiality',
    title: 'Traceable Natural Fibres',
    description: 'RWS-certified double-faced virgin wool, Grade-A cashmere, and organic European flax linen.',
  },
  {
    icon: Sparkles,
    eyebrow: '02 / Craft',
    title: 'Architectural Tailoring',
    description: 'Numbered small-batch runs finished by hand in family-owned Milan and Porto ateliers.',
  },
  {
    icon: ShieldCheck,
    eyebrow: '03 / Concierge',
    title: 'Private Client Care',
    description: 'Complimentary express dispatch, 30-day returns, and lifetime garment seam stewardship.',
  },
];

export function HomePage() {
  const { showToast, user, products, catalogLoading } = useStore();
  const [email, setEmail] = useState('');

  useEffect(() => {
    document.title = 'VELORA — Minimalist Luxury Fashion';
  }, []);

  const featuredProducts = products.filter((p) => p.featured).slice(0, 8);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast('Thank you for subscribing to VELORA Journal.');
    setEmail('');
  };

  return (
    <>
      {/* Full-Bleed Animated Editorial Hero */}
      <section
        style={{
          position: 'relative',
          minHeight: 'clamp(580px, 88vh, 900px)',
          display: 'grid',
          alignItems: 'end',
          overflow: 'hidden',
          backgroundColor: 'var(--bg-secondary)',
        }}
      >
        <motion.img
          src="/images/hero-editorial.jpg"
          alt="Model wearing VELORA double-faced oatmeal wool coat in a sunlit travertine gallery"
          fetchPriority="high"
          initial={{ scale: 1.07, opacity: 0.85 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.4, ease: EDITORIAL_EASE }}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 25%',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(95deg, rgba(13,13,12,0.72) 0%, rgba(13,13,12,0.34) 55%, rgba(13,13,12,0.10) 100%)',
          }}
          aria-hidden="true"
        />

        <div
          className="container"
          style={{
            position: 'relative',
            zIndex: 1,
            paddingBlock: 'clamp(3.5rem, 8vw, 6.5rem)',
            color: '#FAF8F5',
          }}
        >
          <motion.p
            className="eyebrow"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12, ease: EDITORIAL_EASE }}
            style={{ color: 'rgba(250, 248, 245, 0.82)', marginBottom: '1rem' }}
          >
            Atelier 04 &middot; Autumn / Winter 2026
          </motion.p>

          <motion.h1
            className="display-title"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.22, ease: EDITORIAL_EASE }}
            style={{ maxWidth: '14ch', marginBottom: '1.5rem' }}
          >
            Quiet Form, Architectural Drape.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.34, ease: EDITORIAL_EASE }}
            style={{ maxWidth: '44ch', color: 'rgba(250, 248, 245, 0.90)', marginBottom: '2.25rem', fontSize: '0.96875rem', lineHeight: 1.7 }}
          >
            Double-faced virgin wool, mulberry silk, and tactile knitwear tailored in limited runs across Milan and Porto.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.44, ease: EDITORIAL_EASE }}
            style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}
          >
            <Link
              to="/shop"
              className="btn"
              style={{ backgroundColor: '#FAF8F5', color: '#141413' }}
            >
              Shop Now
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link
              to="/collections"
              className="btn"
              style={{ borderColor: 'rgba(250,248,245,0.75)', color: '#FAF8F5', backdropFilter: 'blur(6px)' }}
            >
              View Collection
            </Link>
            {!user && (
              <Link
                to="/register"
                className="btn"
                style={{ borderColor: 'rgba(250,248,245,0.45)', color: '#FAF8F5' }}
              >
                Get Started
              </Link>
            )}
          </motion.div>

          <motion.a
            href="#pillars"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.8 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="hide-mobile inline-flex items-center gap-2 mt-12 text-xs tracking-[0.16em] uppercase"
            style={{ color: 'rgba(250, 248, 245, 0.75)' }}
          >
            <ArrowDown size={14} aria-hidden="true" /> Discover the House
          </motion.a>
        </div>
      </section>

      {/* Atelier Pillars / Value Showcase */}
      <section id="pillars" className="section-tight" style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ATELIER_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <StaggerItem key={pillar.title}>
                  <div
                    className="p-7 h-full transition-all duration-300 hover:-translate-y-1"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      border: '1px solid var(--border-subtle)',
                      boxShadow: 'var(--shadow-subtle)',
                    }}
                  >
                    <div className="flex items-center justify-between mb-5">
                      <span className="eyebrow">{pillar.eyebrow}</span>
                      <Icon size={18} strokeWidth={1.4} aria-hidden="true" style={{ color: 'var(--text-secondary)' }} />
                    </div>
                    <h2 className="font-serif text-2xl mb-2">{pillar.title}</h2>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {pillar.description}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* Women / Men / Kids Editorial Triptych */}
      <section className="page-section">
        <div className="container">
          <RevealSection>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '2rem' }}>
              <div>
                <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>Departments</p>
                <h2 className="section-title">Curated Wardrobes</h2>
              </div>
              <Link to="/shop" className="btn-ghost" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                View All <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </RevealSection>

          <StaggerGrid className="editorial-grid-3">
            {[
              { title: 'Women', subtitle: 'Fluid tailoring & mulberry silk', to: '/women', image: '/images/women-editorial.jpg' },
              { title: 'Men', subtitle: 'Structured coats & merino layers', to: '/men', image: '/images/men-editorial.jpg' },
              { title: 'Unisex', subtitle: 'Heavyweight hoodies, denim & footwear', to: '/unisex', image: '/images/hero-editorial.jpg' },
            ].map((dept) => (
              <StaggerItem key={dept.to}>
                <Link
                  to={dept.to}
                  className="group block relative overflow-hidden"
                  style={{ aspectRatio: '3 / 4', backgroundColor: 'var(--bg-secondary)', boxShadow: 'var(--shadow-subtle)' }}
                >
                  <img
                    src={dept.image}
                    alt={`VELORA ${dept.title} editorial`}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(180deg, transparent 48%, rgba(13,13,12,0.68) 100%)',
                    }}
                    aria-hidden="true"
                  />
                  <div style={{ position: 'absolute', left: '1.5rem', right: '1.5rem', bottom: '1.5rem', color: '#FAF8F5' }}>
                    <h3 className="font-serif" style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>{dept.title}</h3>
                    <p style={{ fontSize: '0.8125rem', color: 'rgba(250,248,245,0.86)' }}>{dept.subtitle}</p>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      <hr className="divider" />

      {/* Featured & Trending Pieces */}
      <section className="page-section">
        <div className="container">
          <RevealSection>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '2.25rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>New Arrivals &amp; Trending</p>
                <h2 className="section-title">Selected Pieces</h2>
              </div>
              <Link to="/shop" className="btn btn-secondary btn-sm">
                Shop Full Catalogue
              </Link>
            </div>
          </RevealSection>

          {user ? (
            catalogLoading ? (
              <div className="product-grid">
                {Array.from({ length: 4 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : (
              <StaggerGrid className="product-grid">
                {featuredProducts.map((product) => (
                  <StaggerItem key={product.id}>
                    <ProductCard product={product} />
                  </StaggerItem>
                ))}
              </StaggerGrid>
            )
          ) : (
            <div
              className="p-8 sm:p-12 text-center"
              style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-secondary)' }}
            >
              <p className="eyebrow mb-2">Private Atelier Catalogue</p>
              <h3 className="font-serif text-3xl mb-3">Sign in to Explore &amp; Shop Seasonal Pieces</h3>
              <p className="text-sm max-w-lg mx-auto mb-6" style={{ color: 'var(--text-secondary)' }}>
                Create an Atelier membership or sign in to browse live inventory, filter by size and fabric, save to your wishlist, and place orders.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link to="/login" className="btn btn-primary btn-sm">Sign In</Link>
                <Link to="/register" className="btn btn-secondary btn-sm">Create Account</Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Editorial Split Campaign */}
      <section style={{ backgroundColor: 'var(--bg-secondary)', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container" style={{ paddingBlock: 'clamp(3rem, 6vw, 5.5rem)' }}>
          <RevealSection>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
                gap: 'clamp(2rem, 5vw, 4.5rem)',
                alignItems: 'center',
              }}
            >
              <div style={{ aspectRatio: '4 / 5', overflow: 'hidden', backgroundColor: 'var(--bg-muted)', boxShadow: 'var(--shadow-card)' }}>
                <img
                  src="/images/women-editorial.jpg"
                  alt="Permanent Essentials campaign"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-103"
                />
              </div>

              <div>
                <p className="eyebrow" style={{ marginBottom: '0.75rem' }}>
                  Core Wardrobe
                </p>
                <h2 className="page-title" style={{ marginBottom: '1.25rem' }}>
                  Permanent Essentials
                </h2>
                <p style={{ color: 'var(--text-secondary)', maxWidth: '46ch', marginBottom: '2rem', lineHeight: 1.75 }}>
                  Organic cotton poplin, Grade-A cashmere knitwear, and enduring silhouettes designed to anchor a quiet, versatile wardrobe. Every seam, horn button, and double-faced lapel is designed to transcend seasonal cycles.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                  <Link to="/shop?collection=essentials" className="btn btn-primary">
                    Shop Essentials
                  </Link>
                  <Link to="/about" className="btn btn-secondary">
                    Our Philosophy
                  </Link>
                </div>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* Special Offers Banner */}
      <section style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}>
        <div className="container py-10 flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="eyebrow mb-2" style={{ color: 'var(--accent-contrast)', opacity: 0.78 }}>
              Seasonal Privilege &middot; Limited Time
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl">
              Complimentary Express Delivery &amp; 15% Off Atelier Edits
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/shop?sale=true"
              className="btn btn-sm"
              style={{ backgroundColor: 'var(--accent-contrast)', color: 'var(--accent)' }}
            >
              Shop Sale &amp; Offers
            </Link>
            <span className="btn btn-sm" style={{ borderColor: 'currentColor', cursor: 'default' }}>
              Code: ATELIER15
            </span>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="page-section">
        <RevealSection className="container" style={{ maxWidth: '640px', textAlign: 'center' }}>
          <p className="eyebrow" style={{ marginBottom: '0.75rem' }}>The Journal</p>
          <h2 className="section-title" style={{ marginBottom: '0.875rem' }}>
            Private Previews &amp; Atelier Notes
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', marginBottom: '2rem' }}>
            Receive early access to numbered Atelier releases and seasonal lookbooks. Use code <strong>VELORA10</strong> on your first order.
          </p>
          <form
            onSubmit={handleNewsletter}
            style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}
          >
            <label htmlFor="home-newsletter" className="visually-hidden">
              Email address
            </label>
            <input
              id="home-newsletter"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              style={{ flex: '1 1 260px', minWidth: '0' }}
            />
            <button type="submit" className="btn btn-primary">
              Subscribe
            </button>
          </form>
        </RevealSection>
      </section>
    </>
  );
}
