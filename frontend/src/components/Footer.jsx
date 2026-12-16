import React from 'react';
import { Link } from 'react-router-dom';
import { STORE } from '../utils/format';

export default function Footer() {
  return (
    <footer className="m-footer">
      <div className="m-footer-grid">
        <div className="m-footer-col">
          <h4>MAY WE HELP YOU?</h4>
          {STORE.whatsapp && <a href={`https://wa.me/${STORE.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp Us</a>}
          <a href={STORE.instagram} target="_blank" rel="noreferrer">Message us on Instagram</a>
          <Link to="/cart">Your Shopping Bag</Link>
        </div>
        <div className="m-footer-col">
          <h4>THE HOUSE</h4>
          <Link to="/">About Aizen Notes</Link>
          <Link to="/journal">The Journal</Link>
          <a href={STORE.instagram} target="_blank" rel="noreferrer">Instagram {STORE.instagramHandle}</a>
        </div>
        <div className="m-footer-col">
          <h4>SHOP</h4>
          <Link to="/shop?for=men">For Him</Link>
          <Link to="/shop?for=women">For Her</Link>
          <Link to="/shop">All Fragrances</Link>
        </div>
        <div className="m-footer-col">
          <h4>SERVICES</h4>
          <span style={{ fontSize: 13, color: '#cfc9c2' }}>Free shipping on every order</span>
          <Link to="/admin">Admin</Link>
        </div>
      </div>
      <p style={{ maxWidth: 1376, margin: '64px auto 0', fontSize: 11, color: '#a8a29b', lineHeight: 1.7 }}>
        Aizen Notes creates original fragrances inspired by well-known scents. We are not affiliated with or endorsed by the brands mentioned; their names are used only to describe the scent profile.
      </p>
      <p style={{ maxWidth: 1376, margin: '16px auto 0', fontSize: 11, color: '#a8a29b', letterSpacing: '0.04em' }}>
        © {new Date().getFullYear()} Aizen Notes. All rights reserved.
      </p>
      <div className="m-footer-mark" aria-hidden="true">AIZÉN NOTES</div>
    </footer>
  );
}
