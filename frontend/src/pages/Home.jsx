import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useReducedMotion, useInView, animate } from 'framer-motion';
import api from '../api';
import ProductCard from '../components/ProductCard';
import Reveal, { SplitText } from '../components/Reveal';
import { ArrowIcon, InstagramIcon } from '../components/Icons';
import { STORE } from '../utils/format';

const EASE = [0.22, 1, 0.36, 1];

const NOTES = [
  { key: 'Top', time: 'The first 15 minutes', title: 'The opening', text: 'Bright, airy notes greet you first — the sparkle that makes someone turn around.' },
  { key: 'Heart', time: 'The next few hours', title: 'The character', text: 'As the top settles, the heart blooms. This is the true personality of the scent — warm, rounded, unmistakably yours.' },
  { key: 'Base', time: 'Well into the night', title: 'The memory', text: 'Woods, resins and musk anchor everything. With 40% oil concentration, the base is what people remember long after you leave the room.' },
];

const CONCENTRATION = [
  { name: 'Eau de Toilette', value: 12, label: '5 – 15%' },
  { name: 'Eau de Parfum', value: 20, label: '15 – 20%' },
  { name: 'Aizen Notes', value: 40, label: '40%', highlight: true },
];

function Hero() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '18%']);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.12]);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-30%']);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="hero">
      <div className="container hero-grid">
        <motion.div className="hero-copy" style={{ y: textY, opacity: fade }}>
          <motion.span className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 1 }}>
            Luxury Perfume · 40% Oil
          </motion.span>
          <h1 className="display hero-title">
            <SplitText text="Scent that" delay={0.35} />
            <br />
            <SplitText text="lingers like" delay={0.5} />
            <br />
            <span className="italic gold"><SplitText text="a memory." delay={0.65} /></span>
          </h1>
          <motion.p className="lead" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 1, ease: EASE }}>
            Experience the essence of luxury. Every bottle of Aizen Notes is composed with a rich 40% oil concentration — so your signature lasts from morning to midnight.
          </motion.p>
          <motion.div className="hero-ctas" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.15, duration: 1, ease: EASE }}>
            <Link to="/shop" className="btn btn-primary">Shop the collection <ArrowIcon /></Link>
            <a href="#collection" className="link-underline">Discover</a>
          </motion.div>
        </motion.div>

        <div className="hero-visual">
          <motion.div
            className="hero-arch"
            initial={reduce ? false : { clipPath: 'inset(100% 0 0 0 round 400px 400px 0 0)' }}
            animate={{ clipPath: 'inset(0% 0 0 0 round 400px 400px 0 0)' }}
            transition={{ duration: 1.6, ease: EASE, delay: 0.15 }}
          >
            <motion.img src="/hero-bottle.jpg" alt="Aizen Notes Pulse perfume bottle" style={{ y: imgY, scale: imgScale }} fetchpriority="high" />
          </motion.div>
          <motion.div className="hero-badge" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.3, duration: 0.9, ease: EASE }}>
            <svg viewBox="0 0 120 120" className="hero-badge-ring" aria-hidden="true">
              <defs><path id="circ" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" /></defs>
              <text><textPath href="#circ">AIZEN NOTES · SIGNATURE · PULSE · </textPath></text>
            </svg>
            <span className="script">Pulse</span>
          </motion.div>
        </div>
      </div>
      <motion.div className="scroll-cue" style={{ opacity: fade }} aria-hidden="true"><span /></motion.div>
    </section>
  );
}

function Marquee() {
  const items = ['40% Oil Concentration', 'Long-Lasting Projection', 'Free Shipping', 'Signature Scents', 'Made to Be Remembered'];
  const row = (
    <div className="marquee-item">{items.map(t => <React.Fragment key={t}><span>{t}</span><i /></React.Fragment>)}</div>
  );
  return <div className="marquee" aria-hidden="true"><div className="marquee-track">{row}{row}</div></div>;
}

function Collection() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/products')
      .then(res => setProducts(Array.isArray(res.data) ? res.data.slice(0, 3) : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <section id="collection" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <Reveal><span className="eyebrow">The Collection</span></Reveal>
            <h2 className="h2"><SplitText text="Signature scents," /><br /><span className="italic"><SplitText text="for every dimension." delay={0.15} /></span></h2>
          </div>
          <Reveal delay={0.2}><Link to="/shop" className="link-underline">View all perfumes <ArrowIcon /></Link></Reveal>
        </div>
        <div className="products-grid">
          {loading
            ? [0, 1, 2].map(i => <div key={i}><div className="skeleton" style={{ aspectRatio: '4/5' }} /><div className="skeleton" style={{ height: 22, width: '60%', marginTop: 20 }} /></div>)
            : products.map((p, i) => <Reveal key={p.id} delay={i * 0.12}><ProductCard product={p} /></Reveal>)}
        </div>
        {!loading && products.length === 0 && <p className="muted" style={{ textAlign: 'center' }}>New fragrances are arriving soon.</p>}
      </div>
    </section>
  );
}

// Pinned section: the bottle stays put while the three note layers scroll past
function Unfold() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [active, setActive] = useState(0);
  useEffect(() => scrollYProgress.on('change', v => setActive(Math.min(2, Math.floor(v * 3)))), [scrollYProgress]);

  const rotate = useTransform(scrollYProgress, [0, 1], [-6, 6]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.96, 1.04, 0.98]);
  const ring1 = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const progress = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  return (
    <section ref={ref} className="unfold" style={{ height: '320vh' }}>
      <div className="unfold-sticky">
        <div className="container unfold-grid">
          <div className="unfold-visual">
            <motion.div className="unfold-ring" style={{ rotate: ring1 }} />
            <motion.div className="unfold-ring r2" style={{ rotate: useTransform(ring1, v => -v) }} />
            {NOTES.map((n, i) => (
              <motion.div key={n.key} className="unfold-layer" animate={{ opacity: active >= i ? 1 : 0.12, scale: active === i ? 1 : 0.94 }} transition={{ duration: 0.8, ease: EASE }} style={{ inset: `${i * 11}%` }}>
                <span>{n.key}</span>
              </motion.div>
            ))}
            <motion.img src="/hero-bottle.jpg" alt="" className="unfold-img" style={{ rotate, scale }} />
          </div>
          <div className="unfold-copy">
            <span className="eyebrow">How a scent unfolds</span>
            <div className="unfold-steps">
              {NOTES.map((n, i) => (
                <motion.div key={n.key} className="unfold-step" animate={{ opacity: active === i ? 1 : 0.28, x: active === i ? 0 : -8 }} transition={{ duration: 0.7, ease: EASE }}>
                  <div className="unfold-num">0{i + 1} — {n.key} notes</div>
                  <h3 className="h2" style={{ fontSize: 'clamp(32px, 3.4vw, 48px)' }}>{n.title}</h3>
                  <p className="muted">{n.time}</p>
                  <p style={{ color: 'var(--text-2)', maxWidth: 440 }}>{n.text}</p>
                </motion.div>
              ))}
            </div>
            <div className="unfold-bar"><motion.span style={{ width: progress }} /></div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Counter({ to, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 2, ease: EASE, onUpdate: v => setVal(Math.round(v)) });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref}>{val}{suffix}</span>;
}

function Concentration() {
  return (
    <section className="section" style={{ background: 'var(--bg-2)' }}>
      <div className="container conc-grid">
        <div>
          <Reveal><span className="eyebrow">Why it lasts</span></Reveal>
          <div className="conc-big"><Counter to={40} suffix="%" /></div>
          <Reveal delay={0.1}><p className="lead">Most perfumes you'll find are eau de toilette or eau de parfum. Aizen Notes is blended at <strong style={{ color: 'var(--text)' }}>40% perfume oil</strong> — richer, deeper and made to stay on your skin.</p></Reveal>
        </div>
        <div className="conc-bars">
          {CONCENTRATION.map((c, i) => (
            <Reveal key={c.name} delay={i * 0.12}>
              <div className="conc-row">
                <div className="conc-label"><span className={c.highlight ? 'gold' : ''}>{c.name}</span><span className="muted">{c.label}</span></div>
                <div className="conc-track">
                  <motion.span className={c.highlight ? 'hl' : ''} initial={{ width: 0 }} whileInView={{ width: `${(c.value / 40) * 100}%` }} viewport={{ once: true, amount: 0.8 }} transition={{ duration: 1.6, ease: EASE, delay: 0.2 + i * 0.15 }} />
                </div>
              </div>
            </Reveal>
          ))}
          <p className="small muted" style={{ marginTop: 8 }}>Typical oil concentration by fragrance type.</p>
        </div>
      </div>
    </section>
  );
}

function Editorial() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-12%', '12%']);
  return (
    <section ref={ref} className="editorial">
      <motion.div className="editorial-bg" style={{ y, backgroundImage: 'url(/hero-bottle.jpg)' }} />
      <div className="editorial-veil" />
      <div className="container editorial-inner">
        <Reveal><span className="eyebrow center" style={{ color: '#e3cb9b' }}>The Art of Perfumery</span></Reveal>
        <h2 className="h1" style={{ color: '#f3eee6', marginTop: 24 }}>
          <SplitText text="An immersive journey," /><br /><span className="italic"><SplitText text="bottled." delay={0.2} /></span>
        </h2>
        <Reveal delay={0.25}><p style={{ color: 'rgba(243,238,230,0.8)', maxWidth: 560, margin: '28px auto 40px', fontSize: 17 }}>Each fragrance is a blend of the finest ingredients — composed slowly, aged patiently, and finished by hand.</p></Reveal>
        <Reveal delay={0.35}><Link to="/shop" className="btn btn-gold">Experience now <ArrowIcon /></Link></Reveal>
      </div>
    </section>
  );
}

function Social() {
  return (
    <section className="section-tight">
      <div className="container social">
        <Reveal><span className="eyebrow center">Join the journey</span></Reveal>
        <h2 className="h2" style={{ marginTop: 20 }}><SplitText text="Follow" /> <span className="italic gold"><SplitText text={STORE.instagramHandle} delay={0.1} /></span></h2>
        <Reveal delay={0.2}><p className="muted" style={{ margin: '18px auto 32px', maxWidth: 480 }}>Behind the scenes, new launches and the day-by-day story of Aizen Notes.</p></Reveal>
        <Reveal delay={0.3}><a href={STORE.instagram} target="_blank" rel="noreferrer" className="btn btn-outline"><InstagramIcon width={18} height={18} /> Follow on Instagram</a></Reveal>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div>
      <Hero />
      <Marquee />
      <Collection />
      <Unfold />
      <Concentration />
      <Editorial />
      <Social />
      <style>{homeCss}</style>
    </div>
  );
}

const homeCss = `
.hero { min-height: 100svh; display: flex; align-items: center; padding: calc(var(--nav-h) + 30px) 0 60px; position: relative; overflow: hidden; }
.hero::before { content: ''; position: absolute; width: 900px; height: 900px; right: -200px; top: -200px; background: radial-gradient(circle, color-mix(in srgb, var(--gold) 14%, transparent), transparent 62%); pointer-events: none; }
.hero-grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: 60px; align-items: center; position: relative; }
.hero-title { font-size: clamp(54px, 8.2vw, 128px); margin: 28px 0 32px; }
.hero-ctas { display: flex; align-items: center; gap: 34px; margin-top: 42px; flex-wrap: wrap; }
.hero-visual { position: relative; justify-self: center; width: min(100%, 480px); }
.hero-arch { aspect-ratio: 3 / 4.1; border-radius: 400px 400px 0 0; overflow: hidden; background: var(--surface); box-shadow: var(--shadow); }
.hero-arch img { width: 100%; height: 115%; object-fit: cover; object-position: center 40%; }
.hero-badge { position: absolute; left: -54px; bottom: 60px; width: 132px; height: 132px; border-radius: 50%; background: var(--bg); border: 1px solid var(--line); display: grid; place-items: center; }
.hero-badge-ring { position: absolute; inset: 6px; animation: spin 22s linear infinite; }
.hero-badge-ring text { font-size: 9.5px; letter-spacing: 3.2px; fill: var(--text-2); font-family: var(--font-sans); }
.hero-badge .script { font-size: 34px; color: var(--gold); }
.scroll-cue { position: absolute; bottom: 28px; left: 50%; width: 1px; height: 56px; background: var(--line); overflow: hidden; }
.scroll-cue span { position: absolute; top: -50%; left: 0; width: 100%; height: 50%; background: var(--gold); animation: cue 2.2s var(--ease) infinite; }
@keyframes cue { to { top: 110%; } }
@media (max-width: 900px) {
  .hero-grid { grid-template-columns: 1fr; gap: 48px; }
  .hero-visual { width: min(88%, 380px); }
  .hero-badge { left: -20px; width: 108px; height: 108px; bottom: 30px; }
  .hero-badge .script { font-size: 28px; }
}

.unfold { position: relative; }
.unfold-sticky { position: sticky; top: 0; height: 100vh; display: flex; align-items: center; overflow: hidden; }
.unfold-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: center; }
.unfold-visual { position: relative; aspect-ratio: 1; width: min(100%, 520px); justify-self: center; display: grid; place-items: center; }
.unfold-ring { position: absolute; inset: 0; border: 1px dashed var(--line-strong); border-radius: 50%; }
.unfold-ring.r2 { inset: 6%; border-style: solid; border-color: var(--line); }
.unfold-layer { position: absolute; border-radius: 50%; border: 1px solid color-mix(in srgb, var(--gold) 55%, transparent); background: radial-gradient(circle, color-mix(in srgb, var(--gold) 7%, transparent), transparent 70%); }
.unfold-layer span { position: absolute; top: -9px; left: 50%; transform: translateX(-50%); background: var(--bg); padding: 0 10px; font-size: 10px; letter-spacing: 0.3em; text-transform: uppercase; color: var(--gold); }
.unfold-img { width: 46%; aspect-ratio: 3/4; object-fit: cover; border-radius: 200px 200px 8px 8px; position: relative; box-shadow: var(--shadow); }
.unfold-steps { display: grid; margin-top: 36px; }
.unfold-step { grid-area: 1 / 1; display: flex; flex-direction: column; gap: 12px; }
.unfold-step:not(:first-child) { }
.unfold-num { font-size: 12px; letter-spacing: 0.22em; text-transform: uppercase; color: var(--gold); }
.unfold-bar { height: 1px; background: var(--line); margin-top: 48px; max-width: 440px; }
.unfold-bar span { display: block; height: 100%; background: var(--gold); }
@media (min-width: 901px) {
  .unfold-steps { display: flex; flex-direction: column; gap: 40px; }
  .unfold-step { grid-area: auto; }
  .unfold-step p.muted { display: none; }
}
@media (max-width: 900px) {
  .unfold-grid { grid-template-columns: 1fr; gap: 28px; }
  .unfold-visual { width: min(70vw, 300px); }
  .unfold-steps { min-height: 210px; }
}

.conc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: center; }
.conc-big { font-family: var(--font-display); font-weight: 300; font-size: clamp(120px, 18vw, 240px); line-height: 0.9; color: var(--gold); margin: 20px 0 28px; letter-spacing: -0.04em; }
.conc-bars { display: flex; flex-direction: column; gap: 32px; }
.conc-label { display: flex; justify-content: space-between; font-size: 14px; margin-bottom: 12px; letter-spacing: 0.04em; }
.conc-track { height: 6px; background: var(--line); border-radius: 6px; overflow: hidden; }
.conc-track span { display: block; height: 100%; background: var(--text-2); border-radius: 6px; }
.conc-track span.hl { background: linear-gradient(90deg, var(--gold), var(--gold-2)); }
@media (max-width: 900px) { .conc-grid { grid-template-columns: 1fr; gap: 48px; } }

.editorial { position: relative; overflow: hidden; min-height: 92vh; display: flex; align-items: center; }
.editorial-bg { position: absolute; inset: -14% 0; background-size: cover; background-position: center; }
.editorial-veil { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(11,10,9,0.55), rgba(11,10,9,0.82)); }
.editorial-inner { position: relative; text-align: center; padding: 120px 28px; }
.social { text-align: center; }
`;
