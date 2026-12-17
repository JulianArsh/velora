import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Ruler, ShieldCheck, Truck, X } from 'lucide-react';
import { Product } from '../data/products';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { apiRequest } from '../lib/api';
import { EDITORIAL_EASE } from '../components/Motion';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { products, addToCart, toggleWishlist, isInWishlist } = useStore();
  const [product, setProduct] = useState<Product | undefined>(() => products.find((p) => p.slug === slug));
  const [loading, setLoading] = useState(!product);

  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const sizeGuideRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const local = products.find((p) => p.slug === slug);
    if (local) {
      setProduct(local);
      setLoading(false);
    }
    if (!slug) return;
    apiRequest<{ product: Product }>(`/api/products/${slug}`)
      .then((res) => setProduct(res.product))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug, products]);

  useEffect(() => {
    if (!product) return;
    document.title = `${product.name} | VELORA`;
    setSelectedColor(product.colors[0]?.name ?? '');
    setSelectedSize(product.sizes[Math.min(1, product.sizes.length - 1)] ?? '');
    setActiveImage(0);
  }, [product]);

  if (loading) {
    return (
      <div className="container page-section">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 animate-pulse">
          <div className="aspect-[3/4]" style={{ backgroundColor: 'var(--bg-secondary)' }} />
          <div className="grid gap-4 content-start">
            <div className="h-8 w-2/3" style={{ backgroundColor: 'var(--bg-secondary)' }} />
            <div className="h-6 w-1/4" style={{ backgroundColor: 'var(--bg-secondary)' }} />
            <div className="h-24 w-full" style={{ backgroundColor: 'var(--bg-secondary)' }} />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container page-section" style={{ textAlign: 'center', paddingBlock: '6rem' }}>
        <h1 className="page-title" style={{ marginBottom: '1rem' }}>Piece Not Found</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          The garment you are looking for is no longer available in this season&apos;s edit.
        </p>
        <Link to="/shop" className="btn btn-primary">Return to Shop</Link>
      </div>
    );
  }

  const saved = isInWishlist(product.id);
  const outOfStock = typeof product.stock === 'number' && product.stock <= 0;
  const related = products.filter((p) => p.id !== product.id && (p.category === product.category || p.collection === product.collection)).slice(0, 4);

  const handleColorSelect = (colorName: string, colorImg?: string) => {
    setSelectedColor(colorName);
    if (colorImg) {
      const idx = product.images.indexOf(colorImg);
      if (idx !== -1) setActiveImage(idx);
    }
  };

  return (
    <div className="container page-section">
      <nav aria-label="Breadcrumb" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
        <Link to="/">Home</Link> /{' '}
        <Link to={`/${product.category}`} style={{ textTransform: 'capitalize' }}>
          {product.category}
        </Link>{' '}
        / <span>{product.name}</span>
      </nav>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))',
          gap: 'clamp(2rem, 5vw, 4.5rem)',
          alignItems: 'start',
        }}
      >
        {/* Image Gallery */}
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div style={{ aspectRatio: '3 / 4', overflow: 'hidden', backgroundColor: 'var(--bg-secondary)', position: 'relative' }}>
            <AnimatePresence mode="wait">
              <motion.img
                key={product.images[activeImage] ?? product.images[0]}
                src={product.images[activeImage] ?? product.images[0]}
                alt={`${product.name} — ${selectedColor}`}
                initial={{ opacity: 0.4, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.4 }}
                transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </AnimatePresence>
          </div>

          {product.images.length > 1 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
              {product.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  aria-label={`View angle ${i + 1} of ${product.name}`}
                  aria-pressed={activeImage === i}
                  style={{
                    aspectRatio: '3 / 4',
                    overflow: 'hidden',
                    border: activeImage === i ? '2px solid var(--border-strong)' : '1px solid var(--border-subtle)',
                    opacity: activeImage === i ? 1 : 0.72,
                  }}
                >
                  <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details & Purchase Controls */}
        <div style={{ position: 'sticky', top: 'calc(var(--header-height) + 2rem)' }}>
          {product.badge && (
            <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>{product.badge}</p>
          )}
          <h1 className="page-title" style={{ marginBottom: '0.75rem' }}>{product.name}</h1>
          <div className="flex items-center gap-4 mb-6">
            <p style={{ fontSize: '1.25rem' }}>${product.price}</p>
            {typeof product.stock === 'number' && (
              <span
                className="eyebrow px-2.5 py-1"
                style={{
                  backgroundColor: outOfStock ? 'var(--danger-bg)' : 'var(--bg-secondary)',
                  color: outOfStock ? 'var(--danger)' : product.stock <= 6 ? 'var(--danger)' : 'var(--success)',
                }}
              >
                {outOfStock ? 'Out of Stock' : product.stock <= 6 ? `Only ${product.stock} left` : 'In Stock'}
              </span>
            )}
          </div>

          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: '2rem' }}>
            {product.description}
          </p>

          {/* Color Selector */}
          <div style={{ marginBottom: '1.75rem' }}>
            <p className="eyebrow" style={{ marginBottom: '0.75rem' }}>
              Color: <span style={{ color: 'var(--text-primary)' }}>{selectedColor}</span>
            </p>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => handleColorSelect(c.name, c.image)}
                  aria-label={`Select color ${c.name}`}
                  aria-pressed={selectedColor === c.name}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: c.hex,
                    border: selectedColor === c.name ? '2px solid var(--border-strong)' : '1px solid var(--border-subtle)',
                    outline: selectedColor === c.name ? '2px solid var(--bg-primary)' : 'none',
                    outlineOffset: '-4px',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Size Selector */}
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <p className="eyebrow">
                Size: <span style={{ color: 'var(--text-primary)' }}>{selectedSize}</span>
              </p>
              <button
                type="button"
                onClick={() => sizeGuideRef.current?.showModal()}
                style={{ fontSize: '0.75rem', textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '0.375rem', color: 'var(--text-secondary)' }}
              >
                <Ruler size={14} aria-hidden="true" /> Size Guide
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(64px, 1fr))', gap: '0.5rem' }}>
              {product.sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  aria-pressed={selectedSize === sz}
                  style={{
                    minHeight: '46px',
                    border: selectedSize === sz ? '1px solid var(--border-strong)' : '1px solid var(--border-subtle)',
                    backgroundColor: selectedSize === sz ? 'var(--accent)' : 'transparent',
                    color: selectedSize === sz ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    fontSize: '0.8125rem',
                    fontWeight: 500,
                  }}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.75rem', marginBottom: '2rem' }}>
            <button
              type="button"
              disabled={outOfStock}
              className="btn btn-primary disabled:opacity-50"
              onClick={() => addToCart(product, selectedSize, selectedColor, 1)}
            >
              {outOfStock ? 'Sold Out' : `Add to Bag — $${product.price}`}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              aria-pressed={saved}
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              onClick={() => toggleWishlist(product.id)}
              style={{ paddingInline: '1rem' }}
            >
              <Heart size={18} strokeWidth={1.5} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          </div>

          {/* Value Props */}
          <div style={{ display: 'grid', gap: '0.75rem', paddingBlock: '1.25rem', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)', marginBottom: '1.5rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Truck size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>Complimentary express shipping on orders over $250</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <ShieldCheck size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>30-day complimentary returns &amp; size exchanges</span>
            </div>
          </div>

          {/* Accordions */}
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            <details open style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1rem' }}>
              <summary style={{ cursor: 'pointer', fontSize: '0.75rem', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 500, paddingBlock: '0.5rem' }}>
                Composition &amp; Care
              </summary>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>{product.fabric}</p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{product.care}</p>
            </details>

            <details style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1rem' }}>
              <summary style={{ cursor: 'pointer', fontSize: '0.75rem', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 500, paddingBlock: '0.5rem' }}>
                Fit &amp; Silhouette
              </summary>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>{product.fit}</p>
            </details>
          </div>
        </div>
      </div>

      {/* Related Pieces */}
      {related.length > 0 && (
        <section style={{ marginTop: 'clamp(4rem, 7vw, 6rem)', paddingTop: '3rem', borderTop: '1px solid var(--border-subtle)' }}>
          <h2 className="section-title" style={{ marginBottom: '2rem' }}>Complete the Silhouette</h2>
          <div className="product-grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      <dialog ref={sizeGuideRef} className="velora-dialog" aria-labelledby="size-guide-title" closedby="any">
        <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 id="size-guide-title" className="font-serif" style={{ fontSize: '1.5rem' }}>Size Guide</h1>
          <button type="button" className="icon-btn" onClick={() => sizeGuideRef.current?.close()} aria-label="Close size guide">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div style={{ padding: '1.5rem 2rem', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem', textAlign: 'left' }}>
            <caption className="visually-hidden">VELORA Ready-to-Wear Measurements in cm</caption>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                <th scope="col" style={{ padding: '0.625rem 0.5rem' }}>Size</th>
                <th scope="col" style={{ padding: '0.625rem 0.5rem' }}>Chest (cm)</th>
                <th scope="col" style={{ padding: '0.625rem 0.5rem' }}>Waist (cm)</th>
                <th scope="col" style={{ padding: '0.625rem 0.5rem' }}>Hip (cm)</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['XS', '82–86', '64–68', '90–94'],
                ['S', '87–91', '69–73', '95–99'],
                ['M', '92–96', '74–78', '100–104'],
                ['L', '97–102', '79–84', '105–110'],
                ['XL', '103–108', '85–90', '111–116'],
              ].map(([sz, ch, wa, hi]) => (
                <tr key={sz} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <th scope="row" style={{ padding: '0.625rem 0.5rem', fontWeight: 500 }}>{sz}</th>
                  <td style={{ padding: '0.625rem 0.5rem' }}>{ch}</td>
                  <td style={{ padding: '0.625rem 0.5rem' }}>{wa}</td>
                  <td style={{ padding: '0.625rem 0.5rem' }}>{hi}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </dialog>
    </div>
  );
}
