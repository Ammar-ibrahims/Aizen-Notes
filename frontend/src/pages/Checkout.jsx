import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api';
import { useCart } from '../context/CartContext';
import { optimizeImage } from '../utils/cloudinary';
import { formatPKR, FALLBACK_IMG } from '../utils/format';
import { ArrowIcon } from '../components/Icons';

export default function Checkout() {
  const { cart, totalPrice, clearCart } = useCart();
  const [form, setForm] = useState({ name: '', email: '', city: '', state: '', address: '', phone_number: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState('');

  if (success) {
    return (
      <div className="page container">
        <div className="empty-state">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }} className="success-mark">✓</motion.div>
          <span className="eyebrow center">Order #{success.id}</span>
          <h1 className="h1">Thank you, <span className="italic gold">{success.customer_name?.split(' ')[0]}</span></h1>
          <p className="muted" style={{ maxWidth: 460 }}>Your order has been placed. A confirmation has been sent to <strong style={{ color: 'var(--text)' }}>{success.customer_email}</strong>.</p>
          <Link to="/shop" className="btn btn-primary" style={{ marginTop: 12 }}>Continue shopping</Link>
        </div>
        <style>{`.success-mark { width: 84px; height: 84px; border-radius: 50%; border: 1px solid var(--gold); color: var(--gold); display: grid; place-items: center; font-size: 34px; margin-bottom: 10px; }`}</style>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="page container">
        <div className="empty-state">
          <h1 className="h2">Nothing to checkout</h1>
          <Link to="/shop" className="btn btn-primary">Shop now</Link>
        </div>
      </div>
    );
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handlePhoneChange = (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 11) val = val.slice(0, 11);
    if (val.length > 4) val = `${val.slice(0, 4)}-${val.slice(4)}`;
    setForm({ ...form, phone_number: val });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.city || !form.state || !form.address || !form.phone_number) {
      setError('Please fill in all fields.');
      return;
    }
    if (form.phone_number.length !== 12) {
      setError('Please enter a valid 11-digit phone number.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/api/orders', {
        customer_name: form.name,
        customer_email: form.email,
        city: form.city,
        state: form.state,
        address: form.address,
        phone_number: form.phone_number,
        items: cart.map(item => ({
          product_id: item.id,
          quantity: item.quantity,
          price: item.price,
          variant_ml: item.variant_ml,
        })),
      });
      clearCart();
      setSuccess(res.data?.order || { customer_name: form.name, customer_email: form.email });
      window.scrollTo(0, 0);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="container">
        <span className="eyebrow">Checkout</span>
        <h1 className="h1" style={{ margin: '18px 0 56px' }}>Almost <span className="italic gold">yours.</span></h1>

        <div className="co-grid">
          <form onSubmit={handleSubmit} noValidate className="co-form">
            <h2 className="label" style={{ fontSize: 12 }}>01 — Contact</h2>
            <div className="field">
              <label className="label" htmlFor="name">Full name</label>
              <input id="name" className="input" type="text" autoComplete="name" placeholder="Your full name" value={form.name} onChange={set('name')} />
            </div>
            <div className="form-grid">
              <div className="field">
                <label className="label" htmlFor="email">Email</label>
                <input id="email" className="input" type="email" autoComplete="email" placeholder="you@email.com" value={form.email} onChange={set('email')} />
              </div>
              <div className="field">
                <label className="label" htmlFor="phone">Phone</label>
                <input id="phone" className="input" type="tel" inputMode="numeric" autoComplete="tel" placeholder="0300-0000000" value={form.phone_number} onChange={handlePhoneChange} />
              </div>
            </div>

            <h2 className="label" style={{ fontSize: 12, marginTop: 20 }}>02 — Delivery</h2>
            <div className="form-grid">
              <div className="field">
                <label className="label" htmlFor="city">City</label>
                <input id="city" className="input" autoComplete="address-level2" placeholder="Lahore" value={form.city} onChange={set('city')} />
              </div>
              <div className="field">
                <label className="label" htmlFor="state">State / Province</label>
                <input id="state" className="input" autoComplete="address-level1" placeholder="Punjab" value={form.state} onChange={set('state')} />
              </div>
            </div>
            <div className="field">
              <label className="label" htmlFor="address">Delivery address</label>
              <textarea id="address" className="input" autoComplete="street-address" placeholder="House, street, area" value={form.address} onChange={set('address')} />
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <button type="submit" className="btn btn-primary btn-block" disabled={loading} style={{ marginTop: 8 }}>
              {loading ? 'Placing your order…' : <>Place order — {formatPKR(totalPrice)} PKR <ArrowIcon /></>}
            </button>
          </form>

          <aside className="card co-summary">
            <h2 className="h3" style={{ marginBottom: 20 }}>Your order</h2>
            {cart.map(item => (
              <div key={item.cartKey} className="co-item">
                <div className="co-thumb">
                  <img src={optimizeImage(item.image_url, 200) || FALLBACK_IMG} alt="" />
                  <span>{item.quantity}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <p>{item.name}</p>
                  {item.variant_ml && <p className="small muted">{item.variant_ml} ml</p>}
                </div>
                <span className="small">{formatPKR(item.price * item.quantity)} PKR</span>
              </div>
            ))}
            <div className="divider" style={{ margin: '18px 0' }} />
            <div className="sum-row"><span className="muted">Shipping</span><span className="gold">Free</span></div>
            <div className="sum-row" style={{ fontSize: 18 }}><span>Total</span><span className="price">{formatPKR(totalPrice)} PKR</span></div>
          </aside>
        </div>
      </div>
      <style>{`
        .co-grid { display: grid; grid-template-columns: 1fr 420px; gap: 60px; align-items: start; }
        .co-form { display: flex; flex-direction: column; gap: 20px; }
        .co-summary { position: sticky; top: calc(var(--nav-h) + 24px); }
        .co-item { display: flex; align-items: center; gap: 16px; padding: 10px 0; }
        .co-thumb { position: relative; width: 60px; height: 72px; flex-shrink: 0; }
        .co-thumb img { width: 100%; height: 100%; object-fit: cover; border-radius: 4px; }
        .co-thumb span { position: absolute; top: -8px; right: -8px; width: 22px; height: 22px; border-radius: 50%; background: var(--invert-bg); color: var(--invert-text); font-size: 11px; font-weight: 700; display: grid; place-items: center; }
        .sum-row { display: flex; justify-content: space-between; padding: 6px 0; }
        @media (max-width: 900px) { .co-grid { grid-template-columns: 1fr; } .co-summary { position: static; order: -1; } }
      `}</style>
    </div>
  );
}
