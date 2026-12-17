import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export function WishlistPage() {
  const { products, wishlist, toggleWishlist, addToCart } = useStore();

  useEffect(() => {
    document.title = 'Wishlist | VELORA';
  }, []);

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="container page-section">
      <div style={{ paddingBottom: '2rem', borderBottom: '1px solid var(--border-subtle)', marginBottom: '2.5rem' }}>
        <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>Saved Edit</p>
        <h1 className="page-title">Wishlist ({savedProducts.length})</h1>
      </div>

      {savedProducts.length === 0 ? (
        <div style={{ paddingBlock: '5rem', textAlign: 'center', border: '1px solid var(--border-subtle)' }}>
          <p className="font-serif" style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>
            Your wishlist is empty.
          </p>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
            Save pieces as you explore our collections to revisit them later.
          </p>
          <Link to="/shop" className="btn btn-primary">Explore Collection</Link>
        </div>
      ) : (
        <div className="product-grid">
          {savedProducts.map((product) => {
            const defaultSize = product.sizes[Math.min(1, product.sizes.length - 1)];
            const defaultColor = product.colors[0]?.name ?? 'Default';
            return (
              <article key={product.id} className="product-card">
                <Link to={`/product/${product.slug}`} className="product-card-media">
                  <img src={product.images[0]} alt={product.name} />
                </Link>
                <div className="product-card-meta">
                  <Link to={`/product/${product.slug}`} className="product-card-title">{product.name}</Link>
                  <div className="product-card-sub">
                    <span>{product.subcategory}</span>
                    <span>${product.price}</span>
                  </div>
                </div>
                <div style={{ display: 'grid', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm btn-full"
                    onClick={() => addToCart(product, defaultSize, defaultColor, 1)}
                  >
                    Move to Bag ({defaultSize})
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => toggleWishlist(product.id)}
                  >
                    Remove
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
