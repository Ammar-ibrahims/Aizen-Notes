import React from 'react';
import { Link } from 'react-router-dom';
import { STORE } from '../utils/format';
import { InstagramIcon } from './Icons';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <img src="/logo.png" alt="Aizen Notes" className="logo-img" style={{ height: 22, marginBottom: 22 }} />
            <p className="muted" style={{ maxWidth: 320 }}>
              Luxury fragrances crafted for the discerning soul — with a 40% oil concentration that lingers from morning to midnight.
            </p>
          </div>
          <div>
            <h4>Explore</h4>
            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/shop">Shop All</Link>
              <Link to="/cart">Your Cart</Link>
            </div>
          </div>
          <div>
            <h4>Follow</h4>
            <div className="footer-links">
              <a href={STORE.instagram} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
                <InstagramIcon width={16} height={16} /> Instagram
              </a>
              {STORE.whatsapp && <a href={`https://wa.me/${STORE.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a>}
            </div>
          </div>
          <div>
            <h4>Store</h4>
            <div className="footer-links">
              <span className="muted">Free shipping on every order</span>
              <Link to="/admin">Admin</Link>
            </div>
          </div>
        </div>
        <div className="footer-big" aria-hidden="true">Aizen Notes</div>
        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} Aizen Notes. All rights reserved.</span>
          <span>Crafted with patience, worn with intention.</span>
        </div>
      </div>
    </footer>
  );
}
