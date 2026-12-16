import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { BagIcon, UserIcon, SearchIcon, CloseIcon, PlusIcon, InstagramIcon, ArrowIcon } from './Icons';
import { STORE } from '../utils/format';

export default function Navbar() {
  const { totalItems } = useCart();
  const location = useLocation();
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 400 && y > lastY.current + 4);
      if (y < lastY.current - 4 || y < 400) setHidden(false);
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [location.pathname, location.search]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
  }, [open]);

  const contactHref = STORE.whatsapp ? `https://wa.me/${STORE.whatsapp}` : STORE.instagram;

  return (
    <>
      <header className={`m-header ${hidden && !open ? 'hidden' : ''}`}>
        <div className="m-header-inner">
          <div className="m-left">
            <a href={contactHref} target="_blank" rel="noreferrer" className="hide-m"><PlusIcon width={12} height={12} /> Contact Us</a>
            <NavLink to="/shop" className={({ isActive }) => `navlink hide-m ${isActive ? 'active' : ''}`}>Shop</NavLink>
            <NavLink to="/journal" className={({ isActive }) => `navlink hide-m ${isActive ? 'active' : ''}`}>Journal</NavLink>
            <button className="icon-btn m-only-mobile" onClick={() => setOpen(true)} aria-label="Open menu">
              <svg width="18" height="12" viewBox="0 0 18 12" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M0 1h18M0 6h18M0 11h18" /></svg>
            </button>
          </div>

          <Link to="/" className="wordmark m-logo" aria-label="Aizen Notes home">AIZÉN NOTES</Link>

          <div className="m-right">
            <Link to="/cart" className="icon-btn" aria-label={`Shopping bag, ${totalItems} items`}>
              <BagIcon width={18} height={18} />
              {totalItems > 0 && <span className="badge">{totalItems}</span>}
            </Link>
            <Link to="/admin" className="icon-btn hide-m" aria-label="Account"><UserIcon width={18} height={18} /></Link>
            <Link to="/shop" className="icon-btn hide-m" aria-label="Search the collection"><SearchIcon width={18} height={18} /></Link>
            <button className="m-menu-btn hide-m" onClick={() => setOpen(true)}>
              <svg width="18" height="12" viewBox="0 0 18 12" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M0 1h18M0 6h18M0 11h18" /></svg>
              <span>MENU</span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div className="m-menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
            <div className="m-menu-top">
              <span className="wordmark" style={{ fontSize: 18 }}>AIZÉN NOTES</span>
              <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close menu"><CloseIcon /></button>
            </div>
            <nav className="m-menu-body" aria-label="Menu">
              {[
                { to: '/', label: 'Home' },
                { to: '/shop', label: 'All Fragrances' },
                { to: '/shop?for=men', label: 'For Him' },
                { to: '/shop?for=women', label: 'For Her' },
                { to: '/journal', label: 'Journal' },
                { to: '/cart', label: `Shopping Bag (${totalItems})` },
              ].map((l, i) => (
                <motion.div key={l.to} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.05, duration: 0.5 }}>
                  <Link to={l.to} className="big">{l.label}<ArrowIcon /></Link>
                </motion.div>
              ))}
            </nav>
            <div className="m-menu-foot">
              <a href={STORE.instagram} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}><InstagramIcon width={16} height={16} /> {STORE.instagramHandle}</a>
              <Link to="/admin">Admin</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
