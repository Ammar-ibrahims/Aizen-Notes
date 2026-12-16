import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import { ArrowIcon } from '../components/Icons';
import NotFound from './NotFound';
import { findPost, parseBody, inlineHtml, postPath, sortedPosts, formatDate } from '../data/journal';
import { productPath, setSeo } from '../utils/seo';

export default function JournalPost() {
  const { slug } = useParams();
  const post = findPost(slug);
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (!post) return;
    setSeo({ title: `${post.title} | Aizen Notes`, description: post.description, path: postPath(post) });
    api.get('/api/products').then((r) => setProducts(Array.isArray(r.data) ? r.data : [])).catch(() => {});
  }, [slug]);

  const byId = useMemo(() => Object.fromEntries(products.map((p) => [Number(p.id), p])), [products]);
  const resolve = (u) => { const m = u.match(/^\/product\/(\d+)$/); return m && byId[m[1]] ? productPath(byId[m[1]]) : u; };

  if (!post) return <NotFound />;

  const blocks = parseBody(post.body);
  const more = sortedPosts().filter((p) => p.slug !== post.slug).slice(0, 2);

  // Links inside the article open inside the site (no full page reload)
  const onArticleClick = (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (href.startsWith('/') && !a.target) { e.preventDefault(); navigate(href); }
  };

  const html = (t) => ({ __html: inlineHtml(t, resolve) });

  return (
    <div className="page">
      <article className="container jp">
        <nav className="small muted jp-crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span>/</span><Link to="/journal">Journal</Link>
        </nav>

        <header className="jp-head">
          <span className="eyebrow">{post.tag}</span>
          <h1 className="jp-title">{post.title}</h1>
          <p className="jp-meta small muted">By Aizen Notes · {formatDate(post.date)} · {post.readMinutes} min read</p>
        </header>

        <div className="jp-body" onClick={onArticleClick}>
          {blocks.map((b, i) => {
            switch (b.type) {
              case 'h2': return <h2 key={i} dangerouslySetInnerHTML={html(b.text)} />;
              case 'h3': return <h3 key={i} dangerouslySetInnerHTML={html(b.text)} />;
              case 'quote': return <blockquote key={i} dangerouslySetInnerHTML={html(b.text)} />;
              case 'ul': return <ul key={i}>{b.items.map((t, j) => <li key={j} dangerouslySetInnerHTML={html(t)} />)}</ul>;
              case 'ol': return <ol key={i}>{b.items.map((t, j) => <li key={j} dangerouslySetInnerHTML={html(t)} />)}</ol>;
              case 'product': {
                const p = byId[b.id];
                return p ? <div key={i} className="jp-product"><ProductCard product={p} /></div> : null;
              }
              default: return <p key={i} dangerouslySetInnerHTML={html(b.text)} />;
            }
          })}
        </div>

        {post.faqs?.length > 0 && (
          <section className="jp-faq">
            <h2>Frequently asked questions</h2>
            {post.faqs.map((f, i) => (
              <div key={i} className="jp-faq-item">
                <h3>{f.q}</h3>
                <p>{f.a}</p>
              </div>
            ))}
          </section>
        )}

        <div className="jp-cta">
          <p className="label">Aizen Notes</p>
          <p className="jp-cta-text">Long-lasting impression perfumes, 40% oil, with free delivery in Lahore and all over Pakistan.</p>
          <Link to="/shop" className="btn btn-primary">Shop the collection</Link>
        </div>
      </article>

      {more.length > 0 && (
        <section className="container" style={{ marginTop: 120 }}>
          <div className="section-head">
            <div>
              <span className="eyebrow">Keep reading</span>
              <h2 className="h2">More from the <span className="italic">Journal</span></h2>
            </div>
            <Link to="/journal" className="link-underline">All articles <ArrowIcon /></Link>
          </div>
          <div className="jp-more">
            {more.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.08}>
                <Link to={postPath(p)} className="jp-more-card">
                  <span className="label">{p.tag} · {p.readMinutes} min read</span>
                  <h3>{p.title}</h3>
                  <span className="link-underline">Read <ArrowIcon /></span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <style>{`
        .jp { max-width: 760px; }
        .jp-crumbs { display: flex; gap: 10px; margin-bottom: 40px; }
        .jp-crumbs a:hover { color: var(--text); }
        .jp-title { font-family: var(--font-display); font-weight: 400; font-size: clamp(38px, 5vw, 64px); line-height: 1.05; letter-spacing: -0.01em; margin: 20px 0 22px; }
        .jp-meta { padding-bottom: 36px; border-bottom: 1px solid var(--line); }
        .jp-body { padding-top: 40px; font-size: 17px; line-height: 1.9; color: var(--text-2); }
        .jp-body p { margin: 0 0 22px; }
        .jp-body h2 { font-family: var(--font-display); font-weight: 400; color: var(--text); font-size: clamp(28px, 3vw, 38px); line-height: 1.15; margin: 56px 0 20px; }
        .jp-body h3 { color: var(--text); font-size: 19px; font-weight: 600; margin: 36px 0 12px; }
        .jp-body strong { color: var(--text); font-weight: 600; }
        .jp-body a { color: var(--text); text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 1px; }
        .jp-body ul, .jp-body ol { margin: 0 0 26px; padding-left: 22px; }
        .jp-body ul { list-style: disc; }
        .jp-body ol { list-style: decimal; }
        .jp-body li { margin-bottom: 10px; padding-left: 4px; }
        .jp-body blockquote { margin: 36px 0; padding: 26px 30px; background: var(--surface, #f6f4f0); border-left: 2px solid var(--text); color: var(--text); font-size: 16px; line-height: 1.8; }
        .jp-product { max-width: 340px; margin: 36px 0; }
        .jp-faq { margin-top: 64px; padding-top: 48px; border-top: 1px solid var(--line); }
        .jp-faq h2 { font-family: var(--font-display); font-weight: 400; font-size: clamp(28px, 3vw, 38px); margin-bottom: 18px; }
        .jp-faq-item { padding: 22px 0; border-bottom: 1px solid var(--line); }
        .jp-faq-item h3 { font-size: 16px; font-weight: 600; margin-bottom: 8px; }
        .jp-faq-item p { color: var(--text-2); line-height: 1.8; }
        .jp-cta { margin-top: 64px; padding: 44px; background: #111; color: #f4f1ec; display: flex; flex-direction: column; gap: 16px; align-items: flex-start; }
        .jp-cta .label { color: #bdb6ad; }
        .jp-cta-text { font-family: var(--font-display); font-size: clamp(22px, 2.4vw, 30px); line-height: 1.3; max-width: 32ch; }
        .jp-cta .btn-primary { background: #f4f1ec; color: #111; }
        .jp-more { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        .jp-more-card { display: flex; flex-direction: column; gap: 18px; padding: 36px; border: 1px solid var(--line); height: 100%; transition: border-color .3s; }
        .jp-more-card:hover { border-color: var(--text); }
        .jp-more-card h3 { font-family: var(--font-display); font-weight: 400; font-size: 26px; line-height: 1.2; }
        @media (max-width: 900px) {
          .jp-body { font-size: 16px; }
          .jp-cta { padding: 30px 24px; }
          .jp-more { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
