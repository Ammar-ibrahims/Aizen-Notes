import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { optimizeImage } from '../utils/cloudinary';
import { formatPKR, FALLBACK_IMG } from '../utils/format';
import { ArrowIcon, PlusIcon } from '../components/Icons';

export default function AdminDashboard() {
  const { adminUser } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/api/orders'), api.get('/api/products')])
      .then(([o, p]) => { setOrders(o.data || []); setProducts(p.data || []); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const valid = orders.filter(o => o.status !== 'cancelled');
    const revenue = valid.reduce((s, o) => s + Number(o.total_amount || 0), 0);
    const now = new Date();
    const thisMonth = valid.filter(o => { const d = new Date(o.created_at); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); });
    return {
      revenue,
      monthRevenue: thisMonth.reduce((s, o) => s + Number(o.total_amount || 0), 0),
      orders: orders.length,
      pending: orders.filter(o => o.status === 'pending').length,
      products: products.length,
    };
  }, [orders, products]);

  const lowStock = products.filter(p => Number(p.stock) <= 5).slice(0, 5);
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div>
      <div className="admin-top">
        <div>
          <p className="muted small">{greet}, {adminUser?.username || 'admin'}</p>
          <h1 className="admin-title" style={{ marginTop: 6 }}>Dashboard</h1>
        </div>
        <Link to="/admin/products?new=1" className="btn btn-primary btn-sm"><PlusIcon width={16} height={16} /> Add product</Link>
      </div>

      <div className="stat-grid">
        {[
          { label: 'Total revenue', value: `${formatPKR(stats.revenue)}`, sub: 'PKR · excl. cancelled' },
          { label: 'This month', value: `${formatPKR(stats.monthRevenue)}`, sub: 'PKR' },
          { label: 'Orders', value: stats.orders, sub: `${stats.pending} pending` },
          { label: 'Products', value: stats.products, sub: `${lowStock.length} low on stock` },
        ].map(s => (
          <div key={s.label} className="card">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{loading ? '—' : s.value}</div>
            <div className="small muted">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 className="h3">Recent orders</h2>
            <Link to="/admin/orders" className="link-underline" style={{ fontSize: 11 }}>All orders <ArrowIcon /></Link>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {orders.slice(0, 6).map(o => (
                  <tr key={o.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/admin/orders/${o.id}`)}>
                    <td><Link to={`/admin/orders/${o.id}`}>#{o.id}</Link><div className="small muted">{new Date(o.created_at).toLocaleDateString()}</div></td>
                    <td>{o.customer_name}<div className="small muted">{o.city}</div></td>
                    <td>{formatPKR(o.total_amount)} PKR</td>
                    <td><StatusBadge status={o.status} /></td>
                  </tr>
                ))}
                {!loading && orders.length === 0 && <tr><td colSpan="4" className="muted" style={{ textAlign: 'center', padding: 40 }}>No orders yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h2 className="h3" style={{ marginBottom: 20 }}>Low stock</h2>
          {lowStock.length === 0 ? (
            <p className="muted small">{loading ? 'Loading…' : 'All products are well stocked.'}</p>
          ) : lowStock.map(p => (
            <Link key={p.id} to={`/admin/products?edit=${p.id}`} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
              <img className="thumb" src={optimizeImage(p.image_url, 120) || FALLBACK_IMG} alt="" />
              <div style={{ flex: 1 }}>{p.name}</div>
              <span className={`status ${Number(p.stock) <= 0 ? 'status-cancelled' : 'status-pending'}`}>{p.stock} left</span>
            </Link>
          ))}
        </div>
      </div>
      <style>{`
        .dash-grid { display: grid; grid-template-columns: 1.6fr 1fr; gap: 18px; margin-top: 18px; }
        @media (max-width: 1100px) { .dash-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}
