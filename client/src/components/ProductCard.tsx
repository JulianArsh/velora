import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, X } from 'lucide-react';
import { Product } from '../data/products';
import { useStore } from '../context/StoreContext';

export function ProductCardSkeleton() {
  return (
    <div className="product-card animate-pulse" aria-hidden="true">
      <div className="aspect-[3/4]" style={{ backgroundColor: 'var(--bg-secondary)' }} />
      <div className="h-4 w-3/4 mt-1" style={{ backgroundColor: 'var(--bg-secondary)' }} />
      <div className="h-3 w-1/2" style={{ backgroundColor: 'var(--bg-secondary)' }} />
    </div>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const { isInWishlist, toggleWishlist, addToCart } = useStore();
  const saved = isInWishlist(product.id);
  const defaultSize = product.sizes[Math.min(1, product.sizes.length - 1)] ?? 'M';
  const defaultColor = product.colors[0]?.name ?? 'Default';
  const outOfStock = typeof product.stock === 'number' && product.stock <= 0;

  const [hovered, setHovered] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [qvSize, setQvSize] = useState(defaultSize);
  const [qvColor, setQvColor] = useState(defaultColor);
  const quickViewRef = useRef<HTMLDialogElement>(null);

  const primaryImage = product.images[0];
  const alternateImage = product.images[1] ?? product.images[0];

  useEffect(() => {
    const dialog = quickViewRef.current;
    if (!dialog) return;
    if (quickViewOpen && !dialog.open) dialog.showModal();
    else if (!quickViewOpen && dialog.open) dialog.close();
  }, [quickViewOpen]);

  return (
    <>
      <article
        className="product-card group"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="product-card-media">
          <Link to={`/product/${product.slug}`} aria-label={product.name} className="block w-full h-full relative">
            <img
              src={primaryImage}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover transition-all duration-700"
              style={{ opacity: hovered && alternateImage !== primaryImage ? 0 : 1 }}
            />
            {alternateImage !== primaryImage && (
              <img
                src={alternateImage}
                alt=""
                loading="lazy"
                aria-hidden="true"
                className="w-full h-full object-cover transition-all duration-700 absolute inset-0"
                style={{ opacity: hovered ? 1 : 0, transform: hovered ? 'scale(1.04)' : 'scale(1)' }}
              />
            )}
          </Link>

          {outOfStock ? (
            <span className="product-card-badge" style={{ color: 'var(--danger)' }}>Sold Out</span>
          ) : (
            product.badge && <span className="product-card-badge">{product.badge}</span>
          )}

          <button
            type="button"
            className="product-card-wishlist"
            onClick={() => toggleWishlist(product.id)}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          >
            <Heart size={16} strokeWidth={1.5} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>

          <div
            className="product-card-quickadd grid grid-cols-2 gap-1.5"
            style={{ backgroundColor: 'transparent', padding: 0 }}
          >
            <button
              type="button"
              onClick={() => {
                setQvSize(defaultSize);
                setQvColor(defaultColor);
                setQuickViewOpen(true);
              }}
              className="py-2.5 px-2 text-[11px] font-medium tracking-[0.12em] uppercase flex items-center justify-center gap-1"
              style={{
                backgroundColor: 'light-dark(rgba(250, 248, 245, 0.94), rgba(20, 20, 19, 0.92))',
                color: 'var(--text-primary)',
              }}
            >
              <Eye size={13} aria-hidden="true" /> Quick View
            </button>
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product, defaultSize, defaultColor, 1)}
              className="py-2.5 px-2 text-[11px] font-medium tracking-[0.12em] uppercase disabled:opacity-50"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-contrast)',
              }}
            >
              {outOfStock ? 'Unavailable' : `Add (${defaultSize})`}
            </button>
          </div>
        </div>

        <div className="product-card-meta">
          <div className="flex items-baseline justify-between gap-2">
            <Link to={`/product/${product.slug}`} className="product-card-title hover:underline underline-offset-4">
              {product.name}
            </Link>
            <span className="text-sm font-medium whitespace-nowrap">
              {product.originalPrice && (
                <span className="line-through mr-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                  ${product.originalPrice}
                </span>
              )}
              ${product.price}
            </span>
          </div>
          <div className="product-card-sub">
            <span>{product.subcategory}</span>
            <span>{product.sizes.length} sizes</span>
          </div>
          {product.colors.length > 0 && (
            <div className="swatch-dots" aria-label={`Available in ${product.colors.map((c) => c.name).join(', ')}`}>
              {product.colors.map((c) => (
                <span
                  key={c.name}
                  className="swatch-dot"
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                />
              ))}
            </div>
          )}
        </div>
      </article>

      {/* Quick View Modal */}
      <dialog
        ref={quickViewRef}
        className="velora-dialog"
        style={{ maxWidth: 'min(760px, calc(100vw - 2rem))' }}
        aria-labelledby={`qv-title-${product.id}`}
        onClose={() => setQuickViewOpen(false)}
      >
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="aspect-[3/4] bg-neutral-100 overflow-hidden">
            <img
              src={product.colors.find((c) => c.name === qvColor)?.image ?? product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start gap-2 mb-3">
                <div>
                  <p className="eyebrow mb-1">{product.subcategory}</p>
                  <h1 id={`qv-title-${product.id}`} className="font-serif text-2xl">{product.name}</h1>
                </div>
                <button type="button" className="icon-btn" onClick={() => setQuickViewOpen(false)} aria-label="Close quick view">
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <p className="text-lg font-medium mb-4">${product.price}</p>
              <p className="text-sm mb-5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {product.description}
              </p>

              <div className="mb-4">
                <p className="eyebrow mb-2">Color: {qvColor}</p>
                <div className="flex gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      aria-label={`Select color ${c.name}`}
                      onClick={() => setQvColor(c.name)}
                      className="w-7 h-7 rounded-full"
                      style={{
                        backgroundColor: c.hex,
                        border: qvColor === c.name ? '2px solid var(--border-strong)' : '1px solid var(--border-subtle)',
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <p className="eyebrow mb-2">Size: {qvSize}</p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setQvSize(sz)}
                      className="px-3 py-2 text-xs font-medium"
                      style={{
                        border: qvSize === sz ? '1px solid var(--border-strong)' : '1px solid var(--border-subtle)',
                        backgroundColor: qvSize === sz ? 'var(--accent)' : 'transparent',
                        color: qvSize === sz ? 'var(--accent-contrast)' : 'var(--text-primary)',
                      }}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-2">
              <button
                type="button"
                disabled={outOfStock}
                className="btn btn-primary btn-full"
                onClick={() => {
                  addToCart(product, qvSize, qvColor, 1);
                  setQuickViewOpen(false);
                }}
              >
                {outOfStock ? 'Out of Stock' : `Add to Bag — $${product.price}`}
              </button>
              <Link
                to={`/product/${product.slug}`}
                onClick={() => setQuickViewOpen(false)}
                className="btn btn-secondary btn-full btn-sm"
              >
                View Full Details
              </Link>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
