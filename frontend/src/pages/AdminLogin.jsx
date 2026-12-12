import React, { useState } from 'react';
import { useNavigate, Navigate, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { ArrowIcon } from '../components/Icons';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const expired = new URLSearchParams(useLocation().search).get('expired');

  if (isAuthenticated) return <Navigate to="/admin" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-art" aria-hidden="true">
        <img src="/hero-bottle.jpg" alt="" />
        <div className="login-art-veil" />
        <div className="login-art-text">
          <span className="wordmark" style={{ fontSize: 44, color: '#ffffff', display: 'block', marginBottom: 12 }}>AIZÉN NOTES</span>
          <p style={{ color: 'rgba(243,238,230,0.75)' }}>Store operations</p>
        </div>
      </div>
      <motion.div className="login-panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
        <Link to="/" className="wordmark" style={{ fontSize: 20 }}>AIZÉN NOTES</Link>
        <div style={{ marginTop: 'auto', marginBottom: 'auto', width: '100%' }}>
          <span className="eyebrow">Admin</span>
          <h1 className="h2" style={{ margin: '16px 0 36px' }}>Welcome <span className="italic">back.</span></h1>
          {expired && !error && <div className="alert" style={{ marginBottom: 20, borderColor: 'var(--line-strong)' }}>Your session expired. Please sign in again.</div>}
          {error && <div className="alert alert-error" style={{ marginBottom: 20 }}>{error}</div>}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="field">
              <label className="label" htmlFor="u">Username</label>
              <input id="u" className="input" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Admin username" required />
            </div>
            <div className="field">
              <label className="label" htmlFor="p">Password</label>
              <input id="p" className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={loading} style={{ marginTop: 10 }}>
              {loading ? 'Signing in…' : <>Sign in <ArrowIcon /></>}
            </button>
          </form>
        </div>
        <Link to="/" className="small muted">← Back to store</Link>
      </motion.div>
      <style>{`
        .login-wrap { min-height: 100vh; display: grid; grid-template-columns: 1.1fr 1fr; }
        .login-art { position: relative; overflow: hidden; }
        .login-art img { width: 100%; height: 100%; object-fit: cover; }
        .login-art-veil { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(11,10,9,0.25), rgba(11,10,9,0.85)); }
        .login-art-text { position: absolute; left: 48px; bottom: 48px; }
        .login-panel { padding: 40px clamp(24px, 6vw, 88px); display: flex; flex-direction: column; align-items: flex-start; max-width: 620px; width: 100%; justify-self: center; }
        @media (max-width: 860px) { .login-wrap { grid-template-columns: 1fr; } .login-art { display: none; } .login-panel { min-height: 100vh; } }
      `}</style>
    </div>
  );
}
