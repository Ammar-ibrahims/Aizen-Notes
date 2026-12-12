import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import StatusBadge, { STATUSES } from '../components/StatusBadge';
import { formatPKR } from '../utils/format';
import { SearchIcon } from '../components/Icons';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/api/orders');
      setOrders(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    const prev = orders;
    setOrders(o => o.map(x => x.id === id ? { ...x, status } : x));
    try {
      await api.put(`/api/orders/${id}/status`, { status });
    } catch {
      setOrders(prev);
      alert('Failed to update status.');
    }
  };

  const counts = useMemo(() => {
    const c = { all: orders.length };
    STATUSES.forEach(s => { c[s.value] = orders.filter(o => o.status === s.value).length; });
    return c;
  }, [orders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter(o =>
      (tab === 'all' || o.status === tab) &&
      (!q || `#${o.id} ${o.id} ${o.customer_name} ${o.customer_email} ${o.phone_number} ${o.city}`.toLowerCase().includes(q))
    );
  }, [orders, tab, query]);

  return (
    <div>
      <div className="admin-top">
        <div>
          <p className="muted small">{counts.pending || 0} waiting to be shipped</p>
          <h1 className="admin-title" style={{ marginTop: 6 }}>Orders</h1>
        </div>
        <label className="btn-ghost-sm" style={{ height: 42, cursor: 'text', minWidth: 260 }}>
          <SearchIcon width={15} height={15} />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search name, email, phone, #id" style={{ background: 'none', border: 'none', outline: 'none', color: 'var(--text)', fontWeight: 400, width: '100%' }} />
        </label>
      </div>

      <div className="tabs" style={{ marginBottom: 18 }}>
        {[{ value: 'all', label: 'All' }, ...STATUSES].map(s => (
          <button key={s.value} className={`tab ${tab === s.value ? 'active' : ''}`} onClick={() => setTab(s.value)}>
            {s.label}<span className="count">{counts[s.value] || 0}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="page-loader" style={{ minHeight: 300 }}><div className="spinner" /></div>
      ) : (
        <div className="card" style={{ padding: '18px 8px' }}>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {filtered.map(order => (
                  <tr key={order.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <Link to={`/admin/orders/${order.id}`} style={{ fontWeight: 600 }}>#{order.id}</Link>
                      <div className="small muted">{new Date(order.created_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</div>
                    </td>
                    <td>
                      {order.customer_name}
                      <div className="small muted">{order.customer_email}</div>
                    </td>
                    <td className="small muted">{(order.items || []).reduce((s, i) => s + Number(i.quantity || 0), 0)} item(s)</td>
                    <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{formatPKR(order.total_amount)} PKR</td>
                    <td>
                      <select className={`status status-${order.status}`} style={{ border: 'none', cursor: 'pointer', appearance: 'none', paddingRight: 12 }} value={order.status} onChange={e => handleStatusChange(order.id, e.target.value)} aria-label="Change status">
                        {STATUSES.map(s => <option key={s.value} value={s.value} style={{ background: 'var(--surface)', color: 'var(--text)' }}>{s.label}</option>)}
                      </select>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn-ghost-sm" onClick={() => navigate(`/admin/orders/${order.id}`)}>View</button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan="6" className="muted" style={{ textAlign: 'center', padding: 48 }}>No orders found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
