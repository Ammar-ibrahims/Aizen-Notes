import React from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { optimizeImage } from '../utils/cloudinary';
import { formatPKR, FALLBACK_IMG } from '../utils/format';
import { ArrowIcon, CloseIcon } from '../components/Icons';
import { productPath } from '../utils/seo';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();

  if (cart.length === 0) {
    return (
      <div className="page container">
        <div className="empty-state">
          <span className="eyebrow center">Your cart</span>
          <h1 className="h1">Your cart is <span className="italic gold">empty</span></h1>
          <p className="muted">Discover our luxury fragrances and find your signature.</p>
          <Link to="/shop" className="btn btn-primary" style={{ marginTop: 12 }}>Browse the collection <ArrowIcon /></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <span className="eyebrow">Your cart</span>
        <h1 className="h1" style={{ margin: '18px 0 56px' }}>Shopping bag <span className="muted" style={{ fontSize: '0.45em' }}>({totalItems})</span></h1>

        <div className="cart-grid">
          <div>
            <AnimatePresence initial={false}>
              {cart.map(item => (
                <motion.div key={item.cartKey} className="cart-row" layout exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
                  <Link to={productPath(item)} className="cart-img">
                    <img src={optimizeImage(item.image_url, 300) || FALLBACK_IMG} alt={item.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
                  </Link>
                  <div className="cart-info">
                    <div>
                      <Link to={productPath(item)}><h3 className="h3">{item.name}</h3></Link>
                      <p className="small muted" style={{ marginTop: 4 }}>
                        {[item.category, item.variant_ml ? `${item.variant_ml} ml` : null].filter(Boolean).join(' · ')}
                      </p>
                      <p className="price small" style={{ marginTop: 8 }}>{formatPKR(item.price)} PKR</p>
                    </div>
                    <div className="cart-controls">
                      <div className="qty">
                        <button onClick={() => updateQuantity(item.cartKey, item.quantity - 1)} aria-label="Decrease">−</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.cartKey, item.quantity + 1)} aria-label="Increase">+</button>
                      </div>
                      <span className="price">{formatPKR(item.price * item.quantity)}<small>PKR</small></span>
                      <button className="icon-btn" onClick={() => removeFromCart(item.cartKey)} aria-label={`Remove ${item.name}`}><CloseIcon width={16} height={16} /></button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            <Link to="/shop" className="link-underline" style={{ marginTop: 32 }}>Continue shopping</Link>
          </div>

          <aside className="card summary">
            <h2 className="h3" style={{ marginBottom: 24 }}>Order summary</h2>
            <div className="sum-row"><span className="muted">Subtotal</span><span>{formatPKR(totalPrice)} PKR</span></div>
            <div className="sum-row"><span className="muted">Shipping</span><span className="gold">Free</span></div>
            <div className="divider" style={{ margin: '18px 0' }} />
            <div className="sum-row" style={{ fontSize: 18 }}><span>Total</span><span className="price">{formatPKR(totalPrice)} PKR</span></div>
            <Link to="/checkout" className="btn btn-primary btn-block" style={{ marginTop: 28 }}>Proceed to checkout <ArrowIcon /></Link>
          </aside>
        </div>
      </div>
      <style>{`
        .cart-grid { display: grid; grid-template-columns: 1fr 400px; gap: 60px; align-items: start; }
        .cart-row { display: grid; grid-template-columns: 120px 1fr; gap: 28px; padding: 28px 0; border-top: 1px solid var(--line); overflow: hidden; }
        .cart-row:last-of-type { border-bottom: 1px solid var(--line); }
        .cart-img { aspect-ratio: 4/5; overflow: hidden; border-radius: var(--radius); background: var(--surface); }
        .cart-img img { width: 100%; height: 100%; object-fit: cover; }
        .cart-info { display: flex; justify-content: space-between; gap: 20px; flex-wrap: wrap; }
        .cart-controls { display: flex; align-items: center; gap: 24px; }
        .summary { position: sticky; top: calc(var(--nav-h) + 24px); }
        .sum-row { display: flex; justify-content: space-between; padding: 8px 0; }
        @media (max-width: 900px) {
          .cart-grid { grid-template-columns: 1fr; }
          .cart-row { grid-template-columns: 92px 1fr; gap: 18px; }
          .cart-controls { gap: 14px; width: 100%; justify-content: space-between; }
        }
      `}</style>
    </div>
  );
}
