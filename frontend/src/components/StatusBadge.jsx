import React from 'react';

export const STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function StatusBadge({ status }) {
  const s = (status || 'pending').toLowerCase();
  return <span className={`status status-${s}`}>{s}</span>;
}
