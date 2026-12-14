import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api';
import { useCart } from '../context/CartContext';
import { optimizeImage } from '../utils/cloudinary';
import { formatPKR, FALLBACK_IMG } from '../utils/format';
import ProductCard from '../components/ProductCard';
import { productPath, productTitle, inspirationOf, setSeo } from '../utils/seo';
import Reveal from '../components/Reveal';
import { ArrowIcon, PlusIcon } from '../components/Icons';
import { scentGuideFor } from '../data/scentGuides';

const EASE = [0.22, 1, 0.36, 1];

function Accordion({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="acc">
      <button className="acc-head" onClick={() => setOpen(o => !o)} aria-expanded={open}>
        <span>{title}</span>
        <motion.span animate={{ rotate: open ? 45 : 0 }} transition={{ duration: 0.4 }}><PlusIcon width={16} height={16} /></motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease: EASE }} style={{ overflow: 'hidden' }}>
            <div className="acc-body">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ProductDetail() {
  const { id: idParam } = useParams();
  const id = parseInt(idParam, 10);
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [qty, setQty] = useState(1);
  const { addToCart } = useCart();

  useEffect(() => {
    setLoading(true);
    setQty(1);
    api.get(`/api/products/${id}`)
      .then(res => {
        setProduct(res.data);
        const insp = inspirationOf(res.data.name);
        setSeo({
          title: productTitle(res.data),
          description: `${res.data.name}${insp ? ` — an impression of ${insp}` : ''}. Long-lasting 40% oil perfume by Aizen Notes. Free delivery in Lahore and all over Pakistan.`,
          path: productPath(res.data),
        });
        setSelectedImage(res.data.images?.[0] || res.data.image_url);
        setSelectedVariant(res.data.variants?.length > 0 ? res.data.variants[0] : null);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
    api.get('/api/products')
      .then(res => setRelated((res.data || []).filter(p => String(p.id) !== String(id)).slice(0, 3)))
      .catch(() => {});
  }, [id]);

  const handleAdd = () => {
    addToCart(product, selectedVariant, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!product) {
    return (
      <div className="page container"><div className="empty-state">
        <h2 className="h2">Product not found</h2>
        <Link to="/shop" className="btn btn-primary">Back to shop</Link>
      </div></div>
    );
  }

  const images = (Array.isArray(product.images) && product.images.length ? product.images : [product.image_url]).filter(Boolean);
  const price = selectedVariant ? parseFloat(selectedVariant.price) : parseFloat(product.price);
  const soldOut = Number(product.stock) <= 0;
  const basePrice = product.variants?.length ? Math.min(...product.variants.map(v => parseFloat(v.price)).filter(n => !isNaN(n))) : parseFloat(product.price);
  const guide = scentGuideFor(product, basePrice);

  return (
    <div className="page">
      <div className="container">
        <nav className="small muted crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span>/</span><Link to="/shop">Shop</Link><span>/</span><span style={{ color: 'var(--text)' }}>{product.name}</span>
        </nav>

        <div className="pd-grid">
          <div className="pd-gallery">
            {images.length > 1 && (
              <div className="pd-thumbs">
                {images.map((img, i) => (
                  <button key={i} className={`pd-thumb ${selectedImage === img ? 'active' : ''}`} onClick={() => setSelectedImage(img)} aria-label={`Image ${i + 1}`}>
                    <img src={optimizeImage(img, 200)} alt="" />
                  </button>
                ))}
              </div>
            )}
            <div className="pd-main">
              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedImage}
                  src={optimizeImage(selectedImage, 1200) || FALLBACK_IMG}
                  alt={product.name}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7, ease: EASE }}
                  onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
                />
              </AnimatePresence>
            </div>
          </div>

          <motion.div className="pd-info" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE }}>
            {product.category && <span className="eyebrow">{product.category}</span>}
            <h1 className="h1" style={{ margin: '18px 0 20px' }}>{product.name}</h1>
            <p className="price" style={{ fontSize: 24 }}>{formatPKR(price)}<small>PKR</small></p>

            {product.variants?.length > 0 && (
              <div style={{ marginTop: 36 }}>
                <p className="label" style={{ marginBottom: 14 }}>Size</p>
                <div className="chips">
                  {product.variants.map((v, i) => (
                    <button key={i} className={`chip ${String(selectedVariant?.ml) === String(v.ml) ? 'active' : ''}`} onClick={() => setSelectedVariant(v)}>
                      {v.ml} ml
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pd-buy">
              <div className="qty" aria-label="Quantity">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="Decrease">−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(q => q + 1)} aria-label="Increase">+</button>
              </div>
              <button className={`btn pd-add ${added ? 'btn-gold' : 'btn-primary'}`} onClick={handleAdd} disabled={soldOut || added}>
                {soldOut ? 'Sold out' : added ? 'Added to cart ✓' : <>Add to cart — {formatPKR(price * qty)} PKR</>}
              </button>
            </div>
            {!soldOut && (
              <Link to="/cart" className="link-underline" style={{ marginTop: 22 }}>Go to cart <ArrowIcon /></Link>
            )}

            <p className="small" style={{ marginTop: 24, color: soldOut ? 'var(--danger)' : 'var(--success)' }}>
              ● {soldOut ? 'Out of stock' : Number(product.stock) <= 5 ? `Only ${product.stock} left — ready to ship` : 'In stock — ready to ship'}
            </p>

            <div style={{ marginTop: 36 }}>
              <Accordion title="Description" defaultOpen>
                <p style={{ whiteSpace: 'pre-line' }}>{product.description || 'A signature Aizen Notes fragrance.'}</p>
              </Accordion>
              <Accordion title="Concentration">
                <p>Blended with a rich 40% perfume oil concentration for deep projection and lasting wear.</p>
              </Accordion>
              <Accordion title="Shipping">
                <p>Free shipping on every order. You'll receive an email confirmation as soon as your order is placed.</p>
              </Accordion>
            </div>
          </motion.div>
        </div>

        {guide && (
          <section className="pd-guide">
            <Reveal>
              <span className="eyebrow">About this impression</span>
              <h2 className="h2" style={{ margin: '18px 0 28px' }}>{guide.heading}</h2>
              {guide.intro.map((t, i) => <p key={i} className="pd-guide-p">{t}</p>)}
            </Reveal>
            <div className="pd-faq">
              <h2 className="h2" style={{ marginBottom: 24 }}>Frequently asked <span className="italic">questions</span></h2>
              {guide.faqs.map((f, i) => (
                <Accordion key={i} title={f.q}><p>{f.a}</p></Accordion>
              ))}
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section style={{ marginTop: 140 }}>
            <div className="section-head">
              <div>
                <span className="eyebrow">You may also like</span>
                <h2 className="h2">More from the <span className="italic">collection</span></h2>
              </div>
              <Link to="/shop" className="link-underline">View all <ArrowIcon /></Link>
            </div>
            <div className="products-grid">
              {related.map((p, i) => <Reveal key={p.id} delay={i * 0.1}><ProductCard product={p} /></Reveal>)}
            </div>
          </section>
        )}
      </div>
      <style>{`
        .crumbs { display: flex; gap: 10px; margin-bottom: 36px; flex-wrap: wrap; }
        .crumbs a:hover { color: var(--text); }
        .pd-grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: 80px; align-items: start; }
        .pd-gallery { display: grid; grid-template-columns: auto 1fr; gap: 16px; position: sticky; top: calc(var(--nav-h) + 20px); }
        .pd-thumbs { display: flex; flex-direction: column; gap: 12px; }
        .pd-thumb { width: 72px; aspect-ratio: 4/5; border-radius: 4px; overflow: hidden; opacity: 0.5; border: 1px solid transparent; transition: all 0.3s; }
        .pd-thumb img { width: 100%; height: 100%; object-fit: cover; }
        .pd-thumb.active, .pd-thumb:hover { opacity: 1; border-color: var(--gold); }
        .pd-main { aspect-ratio: 4/5; overflow: hidden; border-radius: var(--radius); background: var(--surface); grid-column: 2; }
        .pd-main img { width: 100%; height: 100%; object-fit: cover; }
        .pd-buy { display: flex; gap: 12px; margin-top: 36px; }
        .pd-buy .qty { height: 54px; }
        .pd-add { flex: 1 1 auto; min-height: 54px; }
        .pd-guide { margin-top: 140px; display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: start; }
        .pd-guide-p { color: var(--text-2); line-height: 1.9; margin-bottom: 18px; max-width: 60ch; }
        .pd-faq .acc-head { text-transform: none; letter-spacing: 0.02em; font-size: 15px; text-align: left; gap: 16px; }
        .acc { border-top: 1px solid var(--line); }
        .acc:last-child { border-bottom: 1px solid var(--line); }
        .acc-head { width: 100%; display: flex; justify-content: space-between; align-items: center; padding: 20px 0; font-size: 12px; font-weight: 600; letter-spacing: 0.2em; text-transform: uppercase; }
        .acc-body { padding-bottom: 22px; color: var(--text-2); line-height: 1.8; }
        @media (max-width: 900px) {
          .pd-guide { grid-template-columns: 1fr; gap: 48px; margin-top: 90px; }
          .pd-grid { grid-template-columns: 1fr; gap: 40px; }
          .pd-gallery { position: static; grid-template-columns: 1fr; }
          .pd-main { grid-column: 1; grid-row: 1; }
          .pd-thumbs { flex-direction: row; overflow-x: auto; }
          .pd-thumb { width: 64px; flex-shrink: 0; }
          .pd-buy { flex-direction: column; }
          .pd-buy .qty { width: fit-content; }
          .pd-add { flex: none; width: 100%; height: 56px; white-space: normal; text-align: center; line-height: 1.3; }
        }
      `}</style>
    </div>
  );
}
