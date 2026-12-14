import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import api from '../api';
import ProductCard, { splitName } from '../components/ProductCard';
import Reveal, { SplitText } from '../components/Reveal';
import { useCart } from '../context/CartContext';
import { optimizeImage } from '../utils/cloudinary';
import { formatPKR, FALLBACK_IMG } from '../utils/format';
import { matchesAudience } from '../utils/gender';
import { productPath, setSeo } from '../utils/seo';

const EASE = [0.22, 1, 0.36, 1];
const HOME_TITLE = 'Aizen Notes | Long-Lasting Impression Perfumes in Lahore & Pakistan';
const HOME_DESC = 'Luxury impression perfumes inspired by Tom Ford, Creed and more — 40% oil concentration for all-day projection. Based in Lahore, free delivery across Pakistan.';
const TABS = [{ id: 'all', label: 'All' }, { id: 'men', label: 'Men' }, { id: 'women', label: 'Women' }];

function Hero() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '16%']);
  const scale = useTransform(scrollYProgress, [0, 1], [1.04, reduce ? 1.04 : 1.14]);
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section ref={ref} className="m-hero">
      <motion.img src="/hero-bottle.jpg" alt="Pulse by Aizen Notes" className="m-hero-img" style={{ y, scale }} fetchpriority="high" />
      <div className="m-hero-veil" />
      <motion.div className="m-hero-copy" style={{ opacity: fade }}>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 1 }} className="m-hero-kicker">THE SIGNATURE SCENT</motion.p>
        <h1 className="m-hero-title"><SplitText text="PULSE" delay={0.4} /></h1>
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.9, ease: EASE }}>
          <a href="#collection" className="m-link" style={{ color: '#fff' }}>Discover the collection</a>
        </motion.div>
      </motion.div>
    </section>
  );
}

function Featured({ product }) {
  const { addToCart } = useCart();
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const [variant, setVariant] = useState(variants[0] || null);
  const [added, setAdded] = useState(false);
  const images = (product.images?.length ? product.images : [product.image_url]).filter(Boolean);
  const [img, setImg] = useState(images[0]);
  const { title, sub } = splitName(product.name);
  const price = variant ? Number(variant.price) : Number(product.price);
  const soldOut = Number(product.stock) <= 0;
  const firstLine = (product.description || '').replace(/^description:?/i, '').trim().split('\n').map(s => s.trim()).filter(Boolean).find(s => s.length > 20 && !/aizen notes$/i.test(s));

  const add = () => {
    addToCart(product, variant);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <section className="m-featured">
      <Reveal><p className="eyebrow">NEW IN</p></Reveal>
      <h2 className="h1" style={{ maxWidth: 1100, margin: '0 auto' }}><SplitText text={`${title}${sub ? ' — ' + sub : ''}`} stagger={0.03} /></h2>
      {firstLine && <Reveal delay={0.1}><p className="lead" style={{ margin: '0 auto', textAlign: 'center', maxWidth: 640 }}>{firstLine.length > 160 ? firstLine.slice(0, 157) + '…' : firstLine}</p></Reveal>}
      <Reveal delay={0.15} className="m-featured-media">
        <Link to={productPath(product)} aria-label={product.name}>
          <img src={optimizeImage(img, 1100) || FALLBACK_IMG} alt={product.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
        </Link>
      </Reveal>
      {images.length > 1 && (
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          {images.slice(0, 4).map((u, i) => (
            <button key={u} onClick={() => setImg(u)} aria-label={`Photo ${i + 1}`} className="m-thumb" style={{ opacity: u === img ? 1 : 0.45 }}>
              <img src={optimizeImage(u, 160)} alt="" />
            </button>
          ))}
        </div>
      )}
      <p className="price" style={{ fontSize: 16, letterSpacing: '0.06em' }}>{formatPKR(price)} PKR</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: 'min(320px, 100%)' }}>
        {variants.map(v => (
          <button key={v.ml} className={`btn ${String(variant?.ml) === String(v.ml) ? 'btn-primary' : 'btn-outline'}`} onClick={() => setVariant(v)} aria-pressed={String(variant?.ml) === String(v.ml)}>
            {v.ml} ML
          </button>
        ))}
        <button className="btn btn-outline" onClick={add} disabled={soldOut || added}>
          {soldOut ? 'Sold out' : added ? 'Added to bag ✓' : 'Add to bag'}
        </button>
        <Link to={productPath(product)} className="m-link" style={{ alignSelf: 'center', marginTop: 10 }}>Discover more</Link>
      </div>
    </section>
  );
}

function Collection({ products, loading }) {
  const [tab, setTab] = useState('all');
  const list = useMemo(() => products.filter(p => matchesAudience(p, tab)), [products, tab]);
  const newestId = products[0]?.id;

  return (
    <section id="collection" className="m-collection">
      <div className="m-collection-head">
        <h2 className="h2" style={{ textAlign: 'center' }}><SplitText text="Discover the collection" /></h2>
        <div className="m-rule" />
        <div className="m-tabs" role="tablist" aria-label="Filter the collection">
          {TABS.map(t => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} className={`m-tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>
          ))}
        </div>
      </div>
      <div className="m-collection-bar">
        <span className="small muted">{loading ? 'Loading…' : `${list.length} fragrances`}</span>
        <Link to={tab === 'all' ? '/shop' : `/shop?for=${tab}`} className="m-link">View all</Link>
      </div>
      <div className="m-grid">
        {loading
          ? [0, 1, 2, 3].map(i => <div key={i} className="m-tile"><div className="skeleton" style={{ aspectRatio: '4/5', marginTop: 18 }} /><div className="skeleton" style={{ height: 14, width: '60%', margin: '6px auto 0' }} /></div>)
          : list.map(p => <ProductCard key={p.id} product={p} badge={p.id === newestId ? 'NEW IN' : undefined} />)}
      </div>
      {!loading && list.length === 0 && <p className="muted" style={{ textAlign: 'center', padding: 60 }}>No fragrances here yet.</p>}
    </section>
  );
}

function House() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);
  return (
    <section ref={ref} className="m-house">
      <div className="m-house-media"><motion.img src="/hero-bottle.jpg" alt="" style={{ y, scale: 1.18 }} /></div>
      <div className="m-house-copy">
        <Reveal><p className="eyebrow">THE HOUSE</p></Reveal>
        <h2 className="h2"><SplitText text="40% oil concentration" /></h2>
        <Reveal delay={0.1}><p className="lead">Richer than an eau de parfum, every bottle is blended to linger — a signature that announces you, then stays long after you leave the room.</p></Reveal>
        <Reveal delay={0.2}><Link to="/shop" className="m-link">Shop the collection</Link></Reveal>
      </div>
    </section>
  );
}

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSeo({ title: HOME_TITLE, description: HOME_DESC, path: '/' });
    api.get('/api/products')
      .then(res => setProducts(Array.isArray(res.data) ? res.data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <Hero />
      <section className="m-intro">
        <Reveal><p>A celebration of scent in every form. Each Aizen Notes fragrance is blended at a 40% oil concentration — composed to open boldly, settle beautifully and stay with you from morning until long after midnight.</p></Reveal>
      </section>
      {products[0] && <Featured product={products[0]} />}
      <Collection products={products} loading={loading} />
      <House />
      <style>{homeCss}</style>
    </div>
  );
}

const homeCss = `
.m-hero { position: relative; height: min(88vh, 820px); min-height: 520px; overflow: hidden; display: flex; align-items: flex-end; justify-content: center; background: #111; }
.m-hero-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 42%; }
.m-hero-veil { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0.05) 30%, rgba(0,0,0,0.55) 100%); }
.m-hero-copy { position: relative; color: #fff; text-align: center; padding: 0 24px 88px; display: flex; flex-direction: column; align-items: center; gap: 18px; }
.m-hero-kicker { margin: 0; font-size: 12px; font-weight: 500; letter-spacing: 0.32em; }
.m-hero-title { margin: 0; font-weight: 300; font-size: clamp(64px, 10vw, 140px); letter-spacing: 0.14em; line-height: 1; padding-left: 0.14em; }
.m-intro { padding: 96px 24px 24px; }
.m-intro p { max-width: 760px; margin: 0 auto; text-align: center; font-size: 18px; line-height: 1.85; font-weight: 300; text-wrap: pretty; }
.m-featured { padding: 88px 24px 120px; display: flex; flex-direction: column; align-items: center; gap: 26px; text-align: center; }
.m-featured-media { width: min(560px, 100%); margin-top: 10px; }
.m-featured-media img { width: 100%; aspect-ratio: 4 / 5; object-fit: cover; background: var(--bg-2); }
.m-thumb { width: 56px; aspect-ratio: 4/5; overflow: hidden; transition: opacity 0.3s; }
.m-thumb img { width: 100%; height: 100%; object-fit: cover; }
.m-collection { padding-top: 40px; }
.m-collection-head { display: flex; flex-direction: column; align-items: center; gap: 22px; padding: 0 24px 40px; }
.m-collection-bar { max-width: 1440px; margin: 0 auto; padding: 0 32px 16px; display: flex; justify-content: space-between; align-items: center; }
.m-collection .m-grid { max-width: 1440px; margin: 0 auto; }
.m-house { display: grid; grid-template-columns: 1fr 1fr; margin-top: 120px; }
.m-house-media { overflow: hidden; min-height: 620px; position: relative; }
.m-house-media img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.m-house-copy { background: var(--bg-2); padding: 80px clamp(24px, 6vw, 96px); display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: 22px; }
@media (max-width: 860px) {
  .m-house { grid-template-columns: 1fr; }
  .m-house-media { min-height: 420px; }
  .m-intro p { font-size: 16px; }
  .m-collection-bar { padding: 0 16px 12px; }
  .m-featured { padding: 64px 20px 88px; }
}
`;
