import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { optimizeImage } from '../utils/cloudinary';
import { formatPKR, fromPrice, FALLBACK_IMG } from '../utils/format';
import { productPath } from '../utils/seo';

// Name like "Sage (For Him) Inspired by Tuscan Leather" -> title "Sage (For Him)" + subtitle "Inspired by Tuscan Leather"
export const splitName = (name = '') => {
  const m = name.match(/^(.*?)\s*[-–—]?\s*(inspired by .*)$/i);
  if (!m || !m[1].trim()) return { title: name, sub: '' };
  return { title: m[1].replace(/[-–—]\s*$/, '').trim(), sub: m[2].replace(/^inspired by/i, 'Inspired by').trim() };
};

export default function ProductCard({ product, badge }) {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const images = (Array.isArray(product.images) && product.images.length ? product.images : [product.image_url]).filter(Boolean);
  const main = images[0] || FALLBACK_IMG;
  const alt = images[1];
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const { price, hasRange } = fromPrice(product);
  const soldOut = Number(product.stock) <= 0;
  const { title, sub } = splitName(product.name);

  const onAdd = (e) => {
    e.preventDefault();
    if (variants.length > 1) return navigate(productPath(product));
    addToCart(product, variants[0] || null);
  };

  return (
    <article className="m-tile">
      {badge && <span className="m-tile-badge">{badge}</span>}
      <Link to={productPath(product)} className="m-tile-media" aria-label={product.name}>
        <img className="main" src={optimizeImage(main, 700)} alt={`${product.name} – Aizen Notes perfume`} loading="lazy" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
        {alt && <img className="alt" src={optimizeImage(alt, 700)} alt="" loading="lazy" />}
        {soldOut ? <span className="m-soldout">SOLD OUT</span> : (
          <span className="m-tile-add">
            <button className="btn btn-primary" onClick={onAdd}>{variants.length > 1 ? 'Choose size' : 'Add to bag'}</button>
          </span>
        )}
      </Link>
      <Link to={productPath(product)} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span className="m-tile-name">{title}</span>
        {sub && <span className="m-tile-meta">{sub}</span>}
      </Link>
      <span className="m-tile-price">
        {variants.length > 0 && <span className="muted" style={{ fontSize: 12 }}>{variants.map(v => `${v.ml} ML`).join(' · ')} — </span>}
        {hasRange && 'from '}{formatPKR(price)} PKR
      </span>
    </article>
  );
}
