import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import ProductCard from '../components/ProductCard';
import { SplitText } from '../components/Reveal';
import { SearchIcon } from '../components/Icons';
import { fromPrice } from '../utils/format';
import { matchesAudience } from '../utils/gender';
import { setSeo } from '../utils/seo';

const TABS = [{ id: 'all', label: 'All' }, { id: 'men', label: 'Men' }, { id: 'women', label: 'Women' }];
const SORTS = [
  { value: 'new', label: 'Newest' },
  { value: 'low', label: 'Price: low to high' },
  { value: 'high', label: 'Price: high to low' },
  { value: 'name', label: 'Name A–Z' },
];

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [params, setParams] = useSearchParams();
  const tab = ['men', 'women'].includes(params.get('for')) ? params.get('for') : 'all';
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('new');

  useEffect(() => {
    api.get('/api/products')
      .then(res => setProducts(Array.isArray(res.data) ? res.data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const who = tab === 'men' ? "Men's" : tab === 'women' ? "Women's" : '';
    setSeo({
      title: `${who ? who + ' ' : ''}Impression Perfumes in Pakistan – Inspired by Designer Scents | Aizen Notes`,
      description: `Shop ${who ? who.toLowerCase() + ' ' : ''}long-lasting impression perfumes inspired by Tom Ford, Creed and other designer fragrances. 40% oil, free delivery in Lahore and all over Pakistan.`,
      path: tab === 'all' ? '/shop' : `/shop?for=${tab}`,
    });
  }, [tab]);

  const setTab = (id) => setParams(id === 'all' ? {} : { for: id }, { replace: true });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter(p => matchesAudience(p, tab) && (!q || `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(q)));
    if (sort === 'low') list = [...list].sort((a, b) => fromPrice(a).price - fromPrice(b).price);
    if (sort === 'high') list = [...list].sort((a, b) => fromPrice(b).price - fromPrice(a).price);
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, tab, query, sort]);

  const newestId = products[0]?.id;
  const title = tab === 'men' ? 'Fragrances for him' : tab === 'women' ? 'Fragrances for her' : 'All fragrances';

  return (
    <div className="page" style={{ paddingBottom: 0 }}>
      <header style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, padding: '0 24px 36px', textAlign: 'center' }}>
        <p className="eyebrow">THE COLLECTION</p>
        <h1 className="h1" key={title}><SplitText text={title} /></h1>
        <div className="m-rule" />
        <div className="m-tabs" role="tablist" aria-label="Filter">
          {TABS.map(t => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} className={`m-tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>
          ))}
        </div>
      </header>

      <div className="shop-bar">
        <span className="small muted">{loading ? 'Loading…' : `${filtered.length} ${filtered.length === 1 ? 'fragrance' : 'fragrances'}`}</span>
        <div className="shop-tools">
          <label className="shop-search">
            <SearchIcon width={15} height={15} />
            <input placeholder="Search" value={query} onChange={e => setQuery(e.target.value)} aria-label="Search fragrances" />
          </label>
          <select className="input" style={{ height: 40, width: 190, fontSize: 12, letterSpacing: '0.06em' }} value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort">
            {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="m-grid" style={{ maxWidth: 1440, margin: '0 auto' }}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map(i => <div key={i} className="m-tile"><div className="skeleton" style={{ aspectRatio: '4/5', marginTop: 18 }} /></div>)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <h3 className="h3">No fragrances found</h3>
          <button className="btn btn-outline btn-sm" onClick={() => { setTab('all'); setQuery(''); }}>Clear filters</button>
        </div>
      ) : (
        <div className="m-grid" style={{ maxWidth: 1440, margin: '0 auto' }}>
          {filtered.map(p => <ProductCard key={p.id} product={p} badge={p.id === newestId ? 'NEW IN' : undefined} />)}
        </div>
      )}
      <div style={{ height: 120 }} />
      <style>{`
        .shop-bar { max-width: 1440px; margin: 0 auto; padding: 0 32px 16px; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }
        .shop-tools { display: flex; gap: 10px; flex-wrap: wrap; }
        .shop-search { display: flex; align-items: center; gap: 8px; height: 40px; padding: 0 14px; border: 1px solid var(--line-strong); color: var(--muted); }
        .shop-search:focus-within { border-color: #111; }
        .shop-search input { background: none; border: none; outline: none; color: var(--text); width: 160px; font-size: 12px; letter-spacing: 0.04em; }
        @media (max-width: 600px) { .shop-bar { padding: 0 16px 12px; } .shop-tools, .shop-search { width: 100%; } .shop-search input { width: 100%; } .shop-tools select { width: 100% !important; } }
      `}</style>
    </div>
  );
}
