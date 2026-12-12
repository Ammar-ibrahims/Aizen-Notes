import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api';
import { optimizeImage } from '../utils/cloudinary';
import { formatPKR, FALLBACK_IMG } from '../utils/format';
import { PlusIcon, SearchIcon, CloseIcon, UploadIcon } from '../components/Icons';

// Product photos are uploaded straight from the browser to Cloudinary (free plan)
const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'diuoiyp4f';
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'aizen notes product';

const EMPTY = { name: '', description: '', price: '', category: '', image_url: '', images: [], stock: '', variants: [] };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [uploading, setUploading] = useState(0);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [drag, setDrag] = useState(false);
  const [formData, setFormData] = useState(EMPTY);
  const fileRef = useRef(null);
  const [params, setParams] = useSearchParams();

  useEffect(() => { fetchProducts(); }, []);

  // Support links like /admin/products?new=1 or ?edit=5 (from the dashboard)
  useEffect(() => {
    if (loading) return;
    if (params.get('new')) { openModal(); setParams({}, { replace: true }); }
    const editId = params.get('edit');
    if (editId) {
      const p = products.find(x => String(x.id) === editId);
      if (p) openModal(p);
      setParams({}, { replace: true });
    }
  }, [loading]); // eslint-disable-line

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(''), 2800);
    return () => clearTimeout(t);
  }, [notice]);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/api/products');
      setProducts(res.data);
    } catch {
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const categories = useMemo(() => [...new Set(products.map(p => (p.category || '').trim()).filter(Boolean))], [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? products.filter(p => `${p.name} ${p.category}`.toLowerCase().includes(q)) : products;
  }, [products, query]);

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? It will be removed from the store (past orders are kept).`)) return;
    try {
      await api.delete(`/api/products/${product.id}`);
      setProducts(prev => prev.filter(p => p.id !== product.id));
      setNotice('Product deleted');
    } catch (err) {
      alert(`Failed to delete product: ${err.response?.data?.error || err.message}`);
    }
  };

  const openModal = (product = null) => {
    setFormError('');
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name || '',
        description: product.description || '',
        price: product.price ?? '',
        category: product.category || '',
        image_url: product.image_url || '',
        images: product.images?.length ? product.images : (product.image_url ? [product.image_url] : []),
        stock: product.stock ?? '',
        variants: Array.isArray(product.variants) ? product.variants : [],
      });
    } else {
      setEditingProduct(null);
      setFormData(EMPTY);
    }
    setIsOpen(true);
  };

  const closeModal = () => {
    if (uploading) return;
    setIsOpen(false);
    setEditingProduct(null);
  };

  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter(f => f.type.startsWith('image/') || f.name.toLowerCase().endsWith('.heic'));
    if (files.length === 0) return;
    setUploading(files.length);
    try {
      const uploadedUrls = [];
      for (const file of files) {
        const data = new FormData();
        data.append('file', file);
        data.append('upload_preset', UPLOAD_PRESET);
        const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { method: 'POST', body: data });
        const cloudData = await res.json();
        if (!res.ok) throw new Error(cloudData.error?.message || 'Cloudinary upload failed');
        uploadedUrls.push(cloudData.secure_url);
        setUploading(n => n - 1);
      }
      setFormData(prev => {
        const images = [...prev.images, ...uploadedUrls];
        return { ...prev, images, image_url: images[0] };
      });
    } catch (err) {
      setFormError(`Image upload failed: ${err.message}`);
    } finally {
      setUploading(0);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const removeImage = (index) => setFormData(prev => {
    const images = prev.images.filter((_, i) => i !== index);
    return { ...prev, images, image_url: images[0] || '' };
  });

  const makeMain = (index) => setFormData(prev => {
    const images = [prev.images[index], ...prev.images.filter((_, i) => i !== index)];
    return { ...prev, images, image_url: images[0] };
  });

  const addVariant = () => setFormData(prev => ({ ...prev, variants: [...prev.variants, { ml: '', price: '' }] }));
  const updateVariant = (index, field, value) => setFormData(prev => {
    const variants = [...prev.variants];
    variants[index] = { ...variants[index], [field]: value };
    return { ...prev, variants };
  });
  const removeVariant = (index) => setFormData(prev => ({ ...prev, variants: prev.variants.filter((_, i) => i !== index) }));

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (uploading) return setFormError('Please wait for images to finish uploading.');
    setFormError('');
    setSaving(true);
    try {
      const payload = {
        ...formData,
        images: Array.isArray(formData.images) ? formData.images : [],
        image_url: formData.images?.[0] || formData.image_url || '',
        variants: (Array.isArray(formData.variants) ? formData.variants : []).filter(v => v.ml !== '' && v.price !== ''),
      };
      if (editingProduct) {
        const res = await api.put(`/api/products/${editingProduct.id}`, payload);
        setProducts(prev => prev.map(p => p.id === editingProduct.id ? res.data : p));
      } else {
        const res = await api.post('/api/products', payload);
        setProducts(prev => [res.data, ...prev]);
      }
      setIsOpen(false);
      setEditingProduct(null);
      setNotice(editingProduct ? 'Product updated' : 'Product created');
    } catch (err) {
      const status = err.response?.status;
      const message = err.response?.data?.error || err.message || 'Unknown error';
      setFormError(status === 401 ? 'Your session has expired. Please sign in again.' : `Failed to save product: ${message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="admin-top">
        <div>
          <p className="muted small">{products.length} products in store</p>
          <h1 className="admin-title" style={{ marginTop: 6 }}>Products</h1>
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <label className="btn-ghost-sm" style={{ height: 42, cursor: 'text', minWidth: 220 }}>
            <SearchIcon width={15} height={15} />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search products" style={{ background: 'none', border: 'none', outline: 'none', color: 'var(--text)', fontWeight: 400, width: '100%' }} />
          </label>
          <button className="btn btn-primary btn-sm" onClick={() => openModal()}><PlusIcon width={16} height={16} /> Add product</button>
        </div>
      </div>

      {loading ? (
        <div className="page-loader" style={{ minHeight: 300 }}><div className="spinner" /></div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : (
        <div className="card" style={{ padding: '18px 8px' }}>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Sizes</th><th>Stock</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
              <tbody>
                {filtered.map(product => (
                  <tr key={product.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <img className="thumb" src={optimizeImage(product.image_url, 120) || FALLBACK_IMG} alt="" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
                        <strong style={{ fontWeight: 600 }}>{product.name}</strong>
                      </div>
                    </td>
                    <td className="muted">{product.category}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatPKR(product.price)} PKR</td>
                    <td className="muted small">{product.variants?.length ? product.variants.map(v => `${v.ml}ml`).join(', ') : '—'}</td>
                    <td>
                      <span className={`status ${Number(product.stock) <= 0 ? 'status-cancelled' : Number(product.stock) <= 5 ? 'status-pending' : 'status-delivered'}`}>{product.stock}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <button className="btn-ghost-sm" onClick={() => openModal(product)}>Edit</button>
                        <button className="btn-ghost-sm danger" onClick={() => handleDelete(product)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan="6" className="muted" style={{ textAlign: 'center', padding: 48 }}>{query ? 'No products match your search.' : 'No products yet — add your first one.'}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
            <motion.form className="drawer" onSubmit={handleSubmit} initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
              <div className="drawer-head">
                <h2 className="h3">{editingProduct ? 'Edit product' : 'New product'}</h2>
                <button type="button" className="icon-btn" onClick={closeModal} aria-label="Close"><CloseIcon /></button>
              </div>

              <div className="drawer-body">
                <div className="field">
                  <span className="label">Photos <span className="muted" style={{ textTransform: 'none', letterSpacing: 0 }}>— the first photo is the main one</span></span>
                  <div
                    className={`dropzone ${drag ? 'drag' : ''}`}
                    onClick={() => fileRef.current?.click()}
                    onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                    onDragLeave={() => setDrag(false)}
                    onDrop={(e) => { e.preventDefault(); setDrag(false); uploadFiles(e.dataTransfer.files); }}
                  >
                    <UploadIcon style={{ margin: '0 auto 8px' }} />
                    {uploading ? <span className="gold">Uploading {uploading} photo{uploading > 1 ? 's' : ''}…</span> : <span>Drag photos here or <u>click to choose</u></span>}
                    <input ref={fileRef} type="file" multiple accept="image/*,.heic" hidden onChange={(e) => uploadFiles(e.target.files)} />
                  </div>
                  {formData.images.length > 0 && (
                    <div className="img-grid" style={{ marginTop: 12 }}>
                      {formData.images.map((url, idx) => (
                        <div key={url + idx} className="img-tile">
                          <img src={optimizeImage(url, 300)} alt={`Photo ${idx + 1}`} />
                          <button type="button" className="x" onClick={() => removeImage(idx)} aria-label="Remove photo">✕</button>
                          {idx === 0 ? <span className="main-badge">Main</span> : <button type="button" className="mk-main" onClick={() => makeMain(idx)}>Make main</button>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="field">
                  <label className="label" htmlFor="pname">Name</label>
                  <input id="pname" className="input" required name="name" value={formData.name} onChange={handleChange} placeholder="e.g. Pulse" />
                </div>
                <div className="form-grid">
                  <div className="field">
                    <label className="label" htmlFor="pcat">Category</label>
                    <input id="pcat" className="input" required name="category" list="cat-list" value={formData.category} onChange={handleChange} placeholder="e.g. Woody" />
                    <datalist id="cat-list">{categories.map(c => <option key={c} value={c} />)}</datalist>
                  </div>
                  <div className="field">
                    <label className="label" htmlFor="pstock">Stock</label>
                    <input id="pstock" className="input" required type="number" min="0" name="stock" value={formData.stock} onChange={handleChange} />
                  </div>
                </div>
                <div className="field">
                  <label className="label" htmlFor="pprice">Base price (PKR)</label>
                  <input id="pprice" className="input" required type="number" min="0" step="0.01" name="price" value={formData.price} onChange={handleChange} />
                  <span className="small muted">Used when there are no sizes below.</span>
                </div>

                <div className="field">
                  <span className="label">Sizes (optional)</span>
                  {formData.variants.map((v, idx) => (
                    <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10 }}>
                      <input className="input" type="number" min="0" placeholder="ml (e.g. 50)" value={v.ml} onChange={e => updateVariant(idx, 'ml', e.target.value)} aria-label="Size in ml" />
                      <input className="input" type="number" min="0" step="0.01" placeholder="Price (PKR)" value={v.price} onChange={e => updateVariant(idx, 'price', e.target.value)} aria-label="Price" />
                      <button type="button" className="btn-ghost-sm danger" style={{ height: 52 }} onClick={() => removeVariant(idx)} aria-label="Remove size">✕</button>
                    </div>
                  ))}
                  <button type="button" className="dropzone" style={{ padding: 14 }} onClick={addVariant}>+ Add size</button>
                </div>

                <div className="field">
                  <label className="label" htmlFor="pdesc">Description</label>
                  <textarea id="pdesc" className="input" required name="description" value={formData.description} onChange={handleChange} style={{ minHeight: 140 }} placeholder="Notes, mood, when to wear it…" />
                </div>

                {formError && <div className="alert alert-error">{formError}</div>}
              </div>

              <div className="drawer-foot">
                <button type="button" className="btn btn-outline btn-sm" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={!!uploading || saving}>
                  {saving ? 'Saving…' : editingProduct ? 'Save changes' : 'Create product'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {notice && (
          <motion.div className="toast" initial={{ opacity: 0, y: 20, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 20, x: '-50%' }}>✓ {notice}</motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
