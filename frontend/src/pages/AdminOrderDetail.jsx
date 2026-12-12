import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api';
import StatusBadge, { STATUSES } from '../components/StatusBadge';
import { formatPKR } from '../utils/format';
import { WhatsAppIcon } from '../components/Icons';

export default function AdminOrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchOrder(); }, [id]); // eslint-disable-line

  const fetchOrder = async () => {
    try {
      const res = await api.get(`/api/orders/detail/${id}`);
      setOrder(res.data);
    } catch (err) {
      console.error(err);
      setError('Order not found.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (status) => {
    setSaving(true);
    try {
      const res = await api.put(`/api/orders/${id}/status`, { status });
      setOrder(o => ({ ...o, status: res.data.status }));
    } catch {
      alert('Failed to update status.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="page-loader" style={{ minHeight: 300 }}><div className="spinner" /></div>;
  if (error || !order) return <div><Link to="/admin/orders" className="small muted">← Orders</Link><div className="alert alert-error" style={{ marginTop: 20 }}>{error}</div></div>;

  // Pakistani numbers like 0300-1234567 -> 923001234567 for WhatsApp
  const digits = (order.phone_number || '').replace(/\D/g, '');
  const waNumber = digits.startsWith('0') ? `92${digits.slice(1)}` : digits;

  return (
    <div style={{ maxWidth: 1000 }}>
      <Link to="/admin/orders" className="small muted">← All orders</Link>
      <div className="admin-top" style={{ marginTop: 14 }}>
        <div>
          <p className="muted small">Placed {new Date(order.created_at).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' })}</p>
          <h1 className="admin-title" style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>Order #{order.id} <StatusBadge status={order.status} /></h1>
        </div>
        <div className="field" style={{ minWidth: 220 }}>
          <label className="label" htmlFor="st">Update status</label>
          <select id="st" className="input" style={{ height: 46 }} value={order.status} disabled={saving} onChange={(e) => handleStatusChange(e.target.value)}>
            {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>

      <div className="od-grid">
        <div className="card">
          <h2 className="stat-label" style={{ marginBottom: 18 }}>Customer</h2>
          <p style={{ fontSize: 18 }}>{order.customer_name}</p>
          <p><a href={`mailto:${order.customer_email}`} className="muted">{order.customer_email}</a></p>
          <p><a href={`tel:${digits}`} className="muted">{order.phone_number || 'N/A'}</a></p>
          {waNumber && (
            <a className="btn-ghost-sm" style={{ marginTop: 16 }} href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Hi ${order.customer_name}, thank you for your Aizen Notes order #${order.id}!`)}`} target="_blank" rel="noreferrer">
              <WhatsAppIcon width={14} height={14} /> Message on WhatsApp
            </a>
          )}
        </div>
        <div className="card">
          <h2 className="stat-label" style={{ marginBottom: 18 }}>Delivery</h2>
          <p style={{ whiteSpace: 'pre-line' }}>{order.address || 'N/A'}</p>
          <p className="muted">{[order.city, order.state].filter(Boolean).join(', ')}</p>
        </div>
      </div>

      <div className="card" style={{ marginTop: 18 }}>
        <h2 className="stat-label" style={{ marginBottom: 10 }}>Items</h2>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Item</th><th style={{ textAlign: 'center' }}>Qty</th><th style={{ textAlign: 'right' }}>Price</th><th style={{ textAlign: 'right' }}>Subtotal</th></tr></thead>
            <tbody>
              {(order.items || []).map((item, i) => (
                <tr key={i}>
                  <td>{item.name}{item.variant_ml && <span className="muted"> · {item.variant_ml} ml</span>}</td>
                  <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                  <td style={{ textAlign: 'right' }}>{formatPKR(item.price)} PKR</td>
                  <td style={{ textAlign: 'right' }}>{formatPKR(Number(item.price) * Number(item.quantity))} PKR</td>
                </tr>
              ))}
              <tr>
                <td colSpan="3" style={{ fontWeight: 600 }}>Total</td>
                <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--gold)', fontSize: 18 }}>{formatPKR(order.total_amount)} PKR</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <style>{`.od-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; } .od-grid p { margin-top: 4px; } @media (max-width: 700px) { .od-grid { grid-template-columns: 1fr; } }`}</style>
    </div>
  );
}
