import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { optimizeImage } from '../utils/cloudinary';
import { formatPKR, fromPrice, FALLBACK_IMG } from '../utils/format';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const images = (Array.isArray(product.images) && product.images.length ? product.images : [product.image_url]).filter(Boolean);
  const main = images[0] || product.image_url || FALLBACK_IMG;
  const alt = images[1];
  const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;
  const { price, hasRange } = fromPrice(product);
  const soldOut = Number(product.stock) <= 0;

  const onQuick = (e) => {
    e.preventDefault();
    if (hasVariants) return navigate(`/product/${product.id}`);
    addToCart(product);
  };

  return (
    <article className="p-card">
      <Link to={`/product/${product.id}`} className="p-card-media" aria-label={product.name}>
        <img className="main" src={optimizeImage(main, 800)} alt={product.name} loading="lazy" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
        {alt && <img className="alt" src={optimizeImage(alt, 800)} alt="" loading="lazy" />}
        {product.category && <span className="p-card-tag">{product.category}</span>}
        {soldOut ? (
          <span className="soldout">Sold out</span>
        ) : (
          <span className="p-card-quick">
            <button className="btn btn-primary btn-sm btn-block" onClick={onQuick}>
              {hasVariants ? 'Choose size' : 'Add to cart'}
            </button>
          </span>
        )}
      </Link>
      <div className="p-card-info">
        <div>
          <Link to={`/product/${product.id}`}><h3 className="p-card-name">{product.name}</h3></Link>
          {hasVariants && <p className="p-card-meta">{product.variants.map(v => `${v.ml}ml`).join(' · ')}</p>}
        </div>
        <span className="price" style={{ whiteSpace: 'nowrap' }}>
          {hasRange && <span className="muted small" style={{ marginRight: 4 }}>from</span>}
          {formatPKR(price)}<small>PKR</small>
        </span>
      </div>
    </article>
  );
}
