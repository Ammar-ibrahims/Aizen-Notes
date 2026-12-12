import React, { Suspense, useState, useEffect } from 'react';
import { Navigate, NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GridIcon, BottleIcon, ReceiptIcon, StoreIcon, LogoutIcon, MenuIcon, CloseIcon } from './Icons';

export default function AdminLayout() {
  const { isAuthenticated, adminUser, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;

  const nav = (
    <>
      <Link to="/admin" className="wordmark" style={{ fontSize: 18, padding: "4px 12px" }}>AIZÉN NOTES</Link>
      <nav className="admin-nav">
        <NavLink to="/admin" end><GridIcon /> Dashboard</NavLink>
        <NavLink to="/admin/products"><BottleIcon /> Products</NavLink>
        <NavLink to="/admin/orders"><ReceiptIcon /> Orders</NavLink>
      </nav>
      <div style={{ flex: 1 }} />
      <nav className="admin-nav">
        <Link to="/" target="_blank"><StoreIcon /> View store</Link>
        <button onClick={logout}><LogoutIcon /> Sign out</button>
      </nav>
      <div className="small muted" style={{ padding: '0 14px' }}>Signed in as <strong style={{ color: 'var(--text)' }}>{adminUser?.username || 'admin'}</strong></div>
    </>
  );

  return (
    <div>
      <div className="admin-mobilebar">
        <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu"><MenuIcon /></button>
        <span className="wordmark" style={{ fontSize: 15 }}>AIZÉN NOTES</span>
        <span style={{ width: 44 }} />
      </div>
      <div className="admin-shell">
        <aside className={`admin-side ${open ? 'open' : ''}`}>
          {open && <button className="icon-btn" style={{ position: 'absolute', top: 16, right: 12 }} onClick={() => setOpen(false)} aria-label="Close menu"><CloseIcon /></button>}
          {nav}
        </aside>
        {open && <div className="modal-overlay" style={{ zIndex: 140 }} onClick={() => setOpen(false)} />}
        <main className="admin-main">
          <Suspense fallback={<div className="page-loader"><div className="spinner" /></div>}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
