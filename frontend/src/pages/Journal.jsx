import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal';
import { ArrowIcon } from '../components/Icons';
import { sortedPosts, postPath, formatDate } from '../data/journal';
import { setSeo } from '../utils/seo';

export default function Journal() {
  const posts = sortedPosts();

  useEffect(() => {
    setSeo({
      title: 'Journal – Perfume Guides & Tips | Aizen Notes',
      description: 'Perfume guides from Aizen Notes: impression perfumes explained, scent guides for famous fragrances, and tips to make your perfume last longer.',
      path: '/journal',
    });
  }, []);

  const [lead, ...rest] = posts;

  return (
    <div className="page">
      <div className="container">
        <header className="jr-head">
          <span className="eyebrow">The Journal</span>
          <h1 className="h1" style={{ marginTop: 18 }}>Notes on <span className="italic">fragrance</span></h1>
          <p className="lead" style={{ marginTop: 22 }}>Guides, scent stories and simple tips — to help you find a perfume you love and make it last.</p>
        </header>

        {lead && (
          <Reveal>
            <Link to={postPath(lead)} className="jr-lead">
              <div className="jr-lead-art" aria-hidden="true">
                <span className="jr-mark">A</span>
              </div>
              <div className="jr-lead-text">
                <span className="label">{lead.tag} · {lead.readMinutes} min read</span>
                <h2 className="h2" style={{ margin: '18px 0 18px' }}>{lead.title}</h2>
                <p className="jr-desc">{lead.description}</p>
                <span className="link-underline" style={{ marginTop: 26 }}>Read the guide <ArrowIcon /></span>
              </div>
            </Link>
          </Reveal>
        )}

        <div className="jr-grid">
          {rest.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.08}>
              <Link to={postPath(p)} className="jr-card">
                <span className="label">{p.tag} · {p.readMinutes} min read</span>
                <h3 className="jr-card-title">{p.title}</h3>
                <p className="jr-desc">{p.description}</p>
                <span className="small muted" style={{ marginTop: 'auto' }}>{formatDate(p.date)}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
      <style>{`
        .jr-head { max-width: 760px; margin-bottom: 72px; }
        .jr-lead { display: grid; grid-template-columns: 1fr 1.2fr; gap: 64px; align-items: center; padding: 48px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
        .jr-lead-art { aspect-ratio: 4/3; background: #111; display: grid; place-items: center; overflow: hidden; }
        .jr-mark { font-family: var(--font-display); font-size: clamp(140px, 18vw, 260px); color: #f4f1ec; line-height: 1; transition: transform 1.2s cubic-bezier(.22,1,.36,1); }
        .jr-lead:hover .jr-mark { transform: scale(1.06); }
        .jr-desc { color: var(--text-2); line-height: 1.8; max-width: 56ch; }
        .jr-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0; margin-top: 0; }
        .jr-card { display: flex; flex-direction: column; gap: 16px; min-height: 280px; padding: 40px 40px 36px 0; border-bottom: 1px solid var(--line); transition: opacity .3s; }
        .jr-grid > *:nth-child(2n) .jr-card { padding: 40px 0 36px 40px; border-left: 1px solid var(--line); }
        .jr-card:hover .jr-card-title { text-decoration: underline; text-underline-offset: 6px; text-decoration-thickness: 1px; }
        .jr-card-title { font-family: var(--font-display); font-weight: 400; font-size: clamp(26px, 2.4vw, 34px); line-height: 1.15; }
        @media (max-width: 900px) {
          .jr-lead { grid-template-columns: 1fr; gap: 32px; padding: 32px 0; }
          .jr-grid { grid-template-columns: 1fr; }
          .jr-card, .jr-grid > *:nth-child(2n) .jr-card { padding: 32px 0; border-left: none; min-height: 0; }
        }
      `}</style>
    </div>
  );
}
