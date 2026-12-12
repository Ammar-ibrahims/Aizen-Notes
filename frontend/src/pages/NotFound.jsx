import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page container">
      <div className="empty-state">
        <span className="eyebrow center">404</span>
        <h1 className="h1">This note has <span className="italic gold">faded</span></h1>
        <p className="muted">The page you are looking for doesn't exist.</p>
        <Link to="/shop" className="btn btn-primary" style={{ marginTop: 12 }}>Explore the collection</Link>
      </div>
    </div>
  );
}
