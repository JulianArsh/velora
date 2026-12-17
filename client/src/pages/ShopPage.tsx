import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { Category, CollectionSlug } from '../data/products';
import { ProductCard, ProductCardSkeleton } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

interface ShopPageProps {
  presetCategory?: Category;
}

const CATEGORY_META: Record<Category | 'all', { title: string; eyebrow: string; description: string; banner?: string }> = {
  all: {
    title: 'Shop All',
    eyebrow: 'Complete Catalogue',
    description: 'Architectural outerwear, fluid tailoring, and elevated essentials across Women, Men, and Kids.',
  },
  women: {
    title: 'Women',
    eyebrow: 'Womenswear',
    description: 'Draped mulberry silk, double-faced virgin wool coats, and refined sculptural knitwear.',
    banner: '/images/women-editorial.jpg',
  },
  men: {
    title: 'Men',
    eyebrow: 'Menswear',
    description: 'Italian cashmere overcoats, organic poplin shirting, and tonal merino layering.',
    banner: '/images/men-editorial.jpg',
  },
  kids: {
    title: 'Kids',
    eyebrow: 'Kidswear',
    description: 'Softly washed European flax linen and organic combed cotton designed for effortless movement.',
    banner: '/images/kids-editorial.jpg',
  },
  unisex: {
    title: 'Unisex',
    eyebrow: 'Gender-Inclusive Capsule',
    description: 'Heavyweight organic loopback hoodies, Japanese selvedge denim, and architectural calfskin footwear.',
    banner: '/images/hero-editorial.jpg',
  },
};

export function ShopPage({ presetCategory }: ShopPageProps) {
  const { products, catalogLoading } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCollection = (searchParams.get('collection') as CollectionSlug | null) ?? 'all';
  const initialSale = searchParams.get('sale') === 'true';

  const [categoryFilter, setCategoryFilter] = useState<Category | 'all'>(presetCategory ?? 'all');
  const [collectionFilter, setCollectionFilter] = useState<CollectionSlug | 'all'>(initialCollection);
  const [subcategoryFilter, setSubcategoryFilter] = useState<string>('all');
  const [sizeFilter, setSizeFilter] = useState<string>('all');
  const [colorFilter, setColorFilter] = useState<string>('all');
  const [priceFilter, setPriceFilter] = useState<'all' | 'under-200' | '200-400' | '400-plus'>('all');
  const [saleOnly, setSaleOnly] = useState<boolean>(initialSale);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest'>('featured');
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setCategoryFilter(presetCategory ?? 'all');
  }, [presetCategory]);

  useEffect(() => {
    const col = (searchParams.get('collection') as CollectionSlug | null) ?? 'all';
    setCollectionFilter(col);
  }, [searchParams]);

  const activeMeta = CATEGORY_META[presetCategory ?? categoryFilter];

  useEffect(() => {
    document.title = `${activeMeta.title} | VELORA`;
  }, [activeMeta.title]);

  const subcategories = useMemo(() => {
    const pool = categoryFilter === 'all' ? products : products.filter((p) => p.category === categoryFilter);
    return Array.from(new Set(pool.map((p) => p.subcategory)));
  }, [products, categoryFilter]);

  const availableSizes = useMemo(() => {
    const pool = categoryFilter === 'all' ? products : products.filter((p) => p.category === categoryFilter);
    return Array.from(new Set(pool.flatMap((p) => p.sizes)));
  }, [products, categoryFilter]);

  const availableColors = useMemo(() => {
    const pool = categoryFilter === 'all' ? products : products.filter((p) => p.category === categoryFilter);
    return Array.from(new Set(pool.flatMap((p) => p.colors.map((c) => c.name))));
  }, [products, categoryFilter]);

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (collectionFilter !== 'all' && p.collection !== collectionFilter) return false;
      if (subcategoryFilter !== 'all' && p.subcategory !== subcategoryFilter) return false;
      if (sizeFilter !== 'all' && !p.sizes.includes(sizeFilter)) return false;
      if (colorFilter !== 'all' && !p.colors.some((c) => c.name === colorFilter)) return false;
      if (saleOnly && !p.originalPrice) return false;
      if (priceFilter === 'under-200' && p.price >= 200) return false;
      if (priceFilter === '200-400' && (p.price < 200 || p.price > 400)) return false;
      if (priceFilter === '400-plus' && p.price <= 400) return false;
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'newest') sorted.sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
    else sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));

    return sorted;
  }, [products, categoryFilter, collectionFilter, subcategoryFilter, sizeFilter, colorFilter, priceFilter, saleOnly, sortBy]);

  const resetFilters = () => {
    if (!presetCategory) setCategoryFilter('all');
    setCollectionFilter('all');
    setSubcategoryFilter('all');
    setSizeFilter('all');
    setColorFilter('all');
    setPriceFilter('all');
    setSaleOnly(false);
    setSortBy('featured');
    if (searchParams.has('collection') || searchParams.has('sale')) {
      searchParams.delete('collection');
      searchParams.delete('sale');
      setSearchParams(searchParams);
    }
  };

  const hasActiveFilters =
    (!presetCategory && categoryFilter !== 'all') ||
    collectionFilter !== 'all' ||
    subcategoryFilter !== 'all' ||
    sizeFilter !== 'all' ||
    colorFilter !== 'all' ||
    priceFilter !== 'all' ||
    saleOnly;

  return (
    <div className="container page-section">
      {/* Category Editorial Header */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: activeMeta.banner ? 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))' : '1fr',
          gap: '2.5rem',
          alignItems: 'center',
          paddingBottom: '2.5rem',
          borderBottom: '1px solid var(--border-subtle)',
          marginBottom: '2rem',
        }}
      >
        <div>
          <nav aria-label="Breadcrumb" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            <Link to="/">Home</Link> / <span>{activeMeta.title}</span>
          </nav>
          <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>{activeMeta.eyebrow}</p>
          <h1 className="page-title" style={{ marginBottom: '1rem' }}>{activeMeta.title}</h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '52ch' }}>{activeMeta.description}</p>
        </div>

        {activeMeta.banner && (
          <div style={{ aspectRatio: '16 / 9', overflow: 'hidden', backgroundColor: 'var(--bg-secondary)' }}>
            <img
              src={activeMeta.banner}
              alt={`${activeMeta.title} editorial banner`}
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 25%' }}
            />
          </div>
        )}
      </div>

      {/* Filter & Sort Toolbar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          marginBottom: '1.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((v) => !v)}
          >
            <SlidersHorizontal size={14} aria-hidden="true" />
            {filtersOpen ? 'Hide Filters' : 'Filter'}
          </button>

          <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            {filteredProducts.length} {filteredProducts.length === 1 ? 'piece' : 'pieces'}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="btn-ghost"
              style={{ fontSize: '0.75rem', textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
            >
              <X size={13} aria-hidden="true" /> Clear filters
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <label htmlFor="sort-select" className="eyebrow">Sort</label>
          <select
            id="sort-select"
            className="select"
            style={{ width: 'auto', minHeight: '40px', paddingBlock: '0.375rem', fontSize: '0.8125rem' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          >
            <option value="featured">Popularity &amp; Featured</option>
            <option value="newest">Newest Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Collapsible Filter Panel */}
      {filtersOpen && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1.25rem',
            padding: '1.5rem',
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-subtle)',
            marginBottom: '2.5rem',
          }}
        >
          {!presetCategory && (
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="filter-dept">Department</label>
              <select
                id="filter-dept"
                className="select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as Category | 'all')}
              >
                <option value="all">All Departments</option>
                <option value="women">Women</option>
                <option value="men">Men</option>
                <option value="unisex">Unisex</option>
                <option value="kids">Kids</option>
              </select>
            </div>
          )}

          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="filter-collection">Collection</label>
            <select
              id="filter-collection"
              className="select"
              value={collectionFilter}
              onChange={(e) => setCollectionFilter(e.target.value as CollectionSlug | 'all')}
            >
              <option value="all">All Collections</option>
              <option value="atelier">Atelier 04</option>
              <option value="essentials">Permanent Essentials</option>
              <option value="autumn-winter">Monolith</option>
            </select>
          </div>

          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="filter-sub">Category</label>
            <select
              id="filter-sub"
              className="select"
              value={subcategoryFilter}
              onChange={(e) => setSubcategoryFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              {subcategories.map((sub) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="filter-size">Size</label>
            <select
              id="filter-size"
              className="select"
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value)}
            >
              <option value="all">All Sizes</option>
              {availableSizes.map((sz) => (
                <option key={sz} value={sz}>{sz}</option>
              ))}
            </select>
          </div>

          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="filter-color">Color</label>
            <select
              id="filter-color"
              className="select"
              value={colorFilter}
              onChange={(e) => setColorFilter(e.target.value)}
            >
              <option value="all">All Colors</option>
              {availableColors.map((col) => (
                <option key={col} value={col}>{col}</option>
              ))}
            </select>
          </div>

          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="filter-price">Price Range</label>
            <select
              id="filter-price"
              className="select"
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value as typeof priceFilter)}
            >
              <option value="all">All Prices</option>
              <option value="under-200">Under $200</option>
              <option value="200-400">$200 – $400</option>
              <option value="400-plus">Over $400</option>
            </select>
          </div>

          <div className="field flex justify-end" style={{ marginBottom: 0 }}>
            <label className="flex items-center gap-2 cursor-pointer" style={{ minHeight: '48px', textTransform: 'none', letterSpacing: 'normal' }}>
              <input type="checkbox" checked={saleOnly} onChange={(e) => setSaleOnly(e.target.checked)} />
              <span className="text-sm">Sale &amp; Discounts Only</span>
            </label>
          </div>
        </div>
      )}

      {/* Product Grid */}
      {catalogLoading ? (
        <div className="product-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div style={{ paddingBlock: '5rem', textAlign: 'center', border: '1px solid var(--border-subtle)' }}>
          <p className="font-serif" style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>
            No pieces match your current selection.
          </p>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Try clearing a filter or exploring our full seasonal edit.
          </p>
          <button type="button" className="btn btn-primary" onClick={resetFilters}>
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
