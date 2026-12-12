import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { BagIcon, WhatsAppIcon } from './Icons';
import { STORE } from '../utils/format';

// Floating cart + WhatsApp buttons, and a small "added to cart" toast
export default function FloatingCart() {
  const { totalItems, lastAdded } = useCart();
  const { pathname } = useLocation();
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!lastAdded) return;
    setToast(lastAdded);
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [lastAdded]);

  const showCart = totalItems > 0 && !['/cart', '/checkout'].includes(pathname);

  return (
    <>
      <div className="float-stack">
        {STORE.whatsapp && (
          <a className="float-btn float-wa" href={`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent('Hi Aizen Notes! I have a question about your perfumes.')}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">
            <WhatsAppIcon />
          </a>
        )}
        <AnimatePresence>
          {showCart && (
            <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}>
              <Link to="/cart" className="float-btn float-cart" aria-label={`Cart, ${totalItems} items`}>
                <BagIcon width={22} height={22} />
                <span className="badge">{totalItems}</span>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {toast && (
          <motion.div className="toast" initial={{ opacity: 0, y: 20, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 20, x: '-50%' }}>
            <span>{toast.name} added to your cart</span>
            <Link to="/cart">View cart</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
