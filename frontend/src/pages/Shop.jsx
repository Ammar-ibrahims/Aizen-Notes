import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api';
import ProductCard from '../components/ProductCard';
import { SplitText } from '../components/Reveal';
import { SearchIcon } from '../components/Icons';
import { fromPrice } from '../utils/format';

const SORTS = [
  { value: 'new', label: 'Newest' },
  { value: 'low', label: 'Price: low to high' },
  { value: 'high', label: 'Price: high to low' },
  { value: 'name', label: 'Name A–Z' },
];

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('new');

  useEffect(() => {
    api.get('/api/products')
      .then(res => setProducts(Array.isArray(res.data) ? res.data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Categories come from the products themselves, so new ones appear automatically
  const categories = useMemo(() => {
    const set = new Set(products.map(p => (p.category || '').trim()).filter(Boolean));
    return ['All', ...set];
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter(p =>
      (activeCategory === 'All' || (p.category || '').trim() === activeCategory) &&
      (!q || `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(q))
    );
    if (sort === 'low') list = [...list].sort((a, b) => fromPrice(a).price - fromPrice(b).price);
    if (sort === 'high') list = [...list].sort((a, b) => fromPrice(b).price - fromPrice(a).price);
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, activeCategory, query, sort]);

  return (
    <div className="page">
      <div className="container">
        <header style={{ marginBottom: 56 }}>
          <span className="eyebrow">The Collection</span>
          <h1 className="h1" style={{ marginTop: 20 }}>
            <SplitText text="Find your" /> <span className="italic gold"><SplitText text="signature." delay={0.12} /></span>
          </h1>
        </header>

        <div className="shop-bar">
          <div className="chips" role="tablist" aria-label="Categories">
            {categories.map(cat => (
              <button key={cat} role="tab" aria-selected={activeCategory === cat} className={`chip ${activeCategory === cat ? 'active' : ''}`} onClick={() => setActiveCategory(cat)}>
                {cat}
              </button>
            ))}
          </div>
          <div className="shop-tools">
            <label className="shop-search">
              <SearchIcon width={16} height={16} />
              <input placeholder="Search perfumes" value={query} onChange={e => setQuery(e.target.value)} aria-label="Search perfumes" />
            </label>
            <select className="input" style={{ height: 44, width: 200, fontSize: 13 }} value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort">
              {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>

        <p className="small muted" style={{ margin: '28px 0 36px' }}>{loading ? 'Loading…' : `${filtered.length} ${filtered.length === 1 ? 'fragrance' : 'fragrances'}`}</p>

        {loading ? (
          <div className="products-grid">
            {[0, 1, 2, 3, 4, 5].map(i => <div key={i}><div className="skeleton" style={{ aspectRatio: '4/5' }} /><div className="skeleton" style={{ height: 22, width: '60%', marginTop: 20 }} /></div>)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <h3 className="h3">No perfumes found</h3>
            <p className="muted">Try another category or search term.</p>
            <button className="btn btn-outline btn-sm" onClick={() => { setActiveCategory('All'); setQuery(''); }}>Clear filters</button>
          </div>
        ) : (
          <motion.div layout className="products-grid">
            <AnimatePresence mode="popLayout">
              {filtered.map((p, i) => (
                <motion.div key={p.id} layout initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: Math.min(i, 8) * 0.05 }}>
                  <ProductCard product={p} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
      <style>{`
        .shop-bar { display: flex; justify-content: space-between; align-items: center; gap: 20px; flex-wrap: wrap; padding-bottom: 24px; border-bottom: 1px solid var(--line); }
        .shop-tools { display: flex; gap: 12px; flex-wrap: wrap; }
        .shop-search { display: flex; align-items: center; gap: 10px; height: 44px; padding: 0 16px; border: 1px solid var(--line-strong); border-radius: var(--radius); color: var(--muted); }
        .shop-search:focus-within { border-color: var(--gold); }
        .shop-search input { background: none; border: none; outline: none; color: var(--text); width: 180px; font-size: 13px; }
        @media (max-width: 600px) { .shop-tools, .shop-search { width: 100%; } .shop-search input { width: 100%; } .shop-tools select { width: 100% !important; } }
      `}</style>
    </div>
  );
}
