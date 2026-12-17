import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon } from 'lucide-react';
import { ProductCard, ProductCardSkeleton } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

const SUGGESTIONS = ['Coat', 'Cashmere', 'Blazer', 'Silk', 'Wool', 'Linen'];

export function SearchPage() {
  const { products, catalogLoading } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') ?? '');

  useEffect(() => {
    document.title = 'Search | VELORA';
  }, []);

  const updateQuery = (val: string) => {
    setQuery(val);
    if (val.trim()) {
      setSearchParams({ q: val });
    } else {
      setSearchParams({});
    }
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 8);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q)
    );
  }, [products, query]);

  return (
    <div className="container page-section">
      <div style={{ maxWidth: '680px', marginBottom: '3rem' }}>
        <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>Catalogue Search</p>
        <h1 className="page-title" style={{ marginBottom: '1.5rem' }}>Search VELORA</h1>

        <search>
          <form onSubmit={(e) => e.preventDefault()} style={{ position: 'relative' }}>
            <label htmlFor="velora-search" className="visually-hidden">
              Search garments, fabrics, or categories
            </label>
            <SearchIcon
              size={18}
              aria-hidden="true"
              style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
            />
            <input
              id="velora-search"
              type="search"
              className="input"
              placeholder="Search coats, cashmere, silk, tailoring..."
              value={query}
              onChange={(e) => updateQuery(e.target.value)}
              style={{ paddingLeft: '2.75rem' }}
              autoFocus
            />
          </form>
        </search>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginRight: '0.25rem' }}>Popular:</span>
          {SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => updateQuery(term)}
              className="btn btn-secondary btn-sm"
              style={{ minHeight: '32px', padding: '0.25rem 0.75rem' }}
            >
              {term}
            </button>
          ))}
        </div>
      </div>

      <p className="eyebrow" style={{ marginBottom: '1.5rem' }}>
        {query.trim() ? `${results.length} results for "${query.trim()}"` : 'Recommended Pieces'}
      </p>

      {catalogLoading ? (
        <div className="product-grid">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div style={{ paddingBlock: '4rem', textAlign: 'center', border: '1px solid var(--border-subtle)' }}>
          <p className="font-serif" style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
            No garments found
          </p>
          <p style={{ color: 'var(--text-secondary)' }}>
            Try searching for &ldquo;Wool&rdquo;, &ldquo;Cashmere&rdquo;, or &ldquo;Blazer&rdquo;.
          </p>
        </div>
      ) : (
        <div className="product-grid">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
