import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export function CollectionsPage() {
  const { collections } = useStore();
  useEffect(() => {
    document.title = 'Collections | VELORA';
  }, []);

  return (
    <div className="container page-section">
      <div style={{ maxWidth: '640px', marginBottom: 'clamp(2.5rem, 5vw, 4rem)' }}>
        <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>Editorial Lookbooks</p>
        <h1 className="page-title" style={{ marginBottom: '1rem' }}>Collections</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Each VELORA capsule is conceived as a cohesive architectural wardrobe—built around tonal neutrals, natural fibres, and enduring proportion.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(3rem, 6vw, 5.5rem)' }}>
        {collections.map((col, idx) => (
          <article
            key={col.slug}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
              gap: 'clamp(1.75rem, 4vw, 4rem)',
              alignItems: 'center',
              paddingBottom: 'clamp(2.5rem, 5vw, 4rem)',
              borderBottom: '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ order: idx % 2 === 1 ? 2 : 1, aspectRatio: '4 / 5', overflow: 'hidden', backgroundColor: 'var(--bg-secondary)' }}>
              <img
                src={col.image}
                alt={`${col.title} lookbook`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            <div style={{ order: idx % 2 === 1 ? 1 : 2 }}>
              <p className="eyebrow" style={{ marginBottom: '0.75rem' }}>{col.season}</p>
              <h2 className="page-title" style={{ marginBottom: '0.75rem' }}>{col.title}</h2>
              <p style={{ fontSize: '1rem', fontWeight: 500, marginBottom: '1rem' }}>{col.subtitle}</p>
              <p style={{ color: 'var(--text-secondary)', maxWidth: '46ch', marginBottom: '2rem', lineHeight: 1.75 }}>
                {col.description}
              </p>
              <Link to={`/shop?collection=${col.slug}`} className="btn btn-primary">
                Shop {col.title}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
