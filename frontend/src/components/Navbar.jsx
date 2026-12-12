import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { BagIcon, MenuIcon, CloseIcon, SunIcon, MoonIcon, UserIcon, InstagramIcon } from './Icons';
import { STORE } from '../utils/format';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/cart', label: 'Cart' },
];

export default function Navbar() {
  const { totalItems } = useCart();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      setHidden(y > 300 && y > lastY.current);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [location.pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
  }, [open]);

  return (
    <>
      <header className={`nav ${scrolled || open ? 'scrolled' : ''} ${hidden && !open ? 'hidden' : ''}`}>
        <div className="container nav-inner">
          <nav className="nav-links desktop" aria-label="Main">
            {LINKS.map(l => (
              <NavLink key={l.to} to={l.to} end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>{l.label}</NavLink>
            ))}
          </nav>
          <button className="icon-btn burger" onClick={() => setOpen(o => !o)} aria-label={open ? 'Close menu' : 'Open menu'}>
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>

          <Link to="/" className="nav-logo" aria-label="Aizen Notes home">
            <img src="/logo.png" alt="Aizen Notes" />
          </Link>

          <div className="nav-actions">
            <button className="icon-btn nav-theme-desktop" onClick={() => toggleTheme()} aria-label="Switch theme" title={theme === 'noir' ? 'Light mode' : 'Dark mode'}>
              {theme === 'noir' ? <SunIcon /> : <MoonIcon />}
            </button>
            <Link to="/admin" className="icon-btn nav-admin-desktop" aria-label="Admin" title="Admin">
              <UserIcon />
            </Link>
            <Link to="/cart" className="icon-btn" aria-label={`Cart, ${totalItems} items`}>
              <BagIcon />
              {totalItems > 0 && <span className="badge">{totalItems}</span>}
            </Link>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="mobile-menu"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div>
              {[...LINKS, { to: '/admin', label: 'Admin' }].map((l, i) => (
                <motion.div key={l.to} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.07, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
                  <Link to={l.to} className="m-link"><span>0{i + 1}</span>{l.label}</Link>
                </motion.div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
              <a href={STORE.instagram} target="_blank" rel="noreferrer" className="link-underline"><InstagramIcon width={16} height={16} /> {STORE.instagramHandle}</a>
              <button className="btn-ghost-sm" onClick={() => toggleTheme()}>{theme === 'noir' ? <SunIcon width={14} height={14} /> : <MoonIcon width={14} height={14} />} {theme === 'noir' ? 'Light' : 'Dark'}</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
