// SEO for Aizen Notes: every page is sent to Google with its own title, description,
// canonical link, social preview tags, structured data (schema.org) and readable text.
// Also serves /sitemap.xml, /robots.txt and /llms.txt.

import { scentGuideFor, originalFor } from '../frontend/src/data/scentGuides.js';
import { POSTS, sortedPosts, postPath, postBodyHtml, formatDate } from '../frontend/src/data/journal.js';

export const SITE_NAME = 'Aizen Notes';
const DEFAULT_SITE = 'https://aizennotes.com';
const INSTAGRAM = 'https://www.instagram.com/aizennotes.pk/';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const jsonLd = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

export const slugify = (s = '') => String(s).toLowerCase()
  .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70);
export const productPath = (p) => `/product/${p.id}-${slugify(p.name)}`;

const HOUSES = [
  [/tuscan leather/i, 'Tom Ford Tuscan Leather'],
  [/oud wood/i, 'Tom Ford Oud Wood'],
  [/aventus/i, 'Creed Aventus'],
  [/bomb\s?shell/i, "Victoria's Secret Bombshell"],
];
export const inspirationOf = (name = '') => {
  const m = name.match(/inspired by\s+(.+)$/i);
  if (!m) return '';
  const raw = m[1].replace(/\s+/g, ' ').trim();
  const orig = originalFor(raw);
  if (orig) return orig;
  for (const [re, full] of HOUSES) if (re.test(raw)) return full;
  return raw;
};
const baseName = (name = '') => name.replace(/\s*[-–—]?\s*inspired by.*$/i, '').trim() || name;
const audience = (p) => {
  const t = `${p.category || ''} ${p.name || ''}`.toLowerCase();
  if (/\b(female|women|woman|her|ladies)\b/.test(t)) return 'women';
  if (/\b(male|men|man|him|gents)\b/.test(t)) return 'men';
  return 'all';
};
const plain = (s = '', max = 300) => {
  const t = String(s).replace(/^description:?/i, '').replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 1).replace(/\s+\S*$/, '') + '…' : t;
};
const priceOf = (p) => {
  const vs = Array.isArray(p.variants) ? p.variants.filter(v => v && v.price !== '' && v.price != null) : [];
  return vs.length ? Math.min(...vs.map(v => Number(v.price))) : Number(p.price);
};
const imagesOf = (p) => (Array.isArray(p.images) && p.images.length ? p.images : [p.image_url]).filter(Boolean);
const pkr = (n) => Number(n || 0).toLocaleString('en-PK');

const organization = (site) => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE_NAME,
  url: site,
  logo: `${site}/logo.png`,
  sameAs: [INSTAGRAM],
  address: { '@type': 'PostalAddress', addressLocality: 'Lahore', addressCountry: 'PK' },
});

const productSchema = (p, site) => {
  const url = site + productPath(p);
  const insp = inspirationOf(p.name);
  const vs = Array.isArray(p.variants) ? p.variants.filter(v => v && v.price !== '' && v.price != null) : [];
  const offer = (price, name) => ({
    '@type': 'Offer',
    url,
    ...(name ? { name } : {}),
    priceCurrency: 'PKR',
    price: String(Number(price).toFixed(0)),
    availability: Number(p.stock) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    itemCondition: 'https://schema.org/NewCondition',
    seller: { '@type': 'Organization', name: SITE_NAME },
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: 'PKR' },
      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'PK' },
    },
  });
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: plain(p.description, 500) || `${p.name} by ${SITE_NAME}${insp ? `, an impression of ${insp}` : ''}.`,
    image: imagesOf(p),
    sku: `AN-${p.id}`,
    brand: { '@type': 'Brand', name: SITE_NAME },
    category: 'Perfume',
    ...(insp ? { keywords: `${insp} impression, ${insp} inspired perfume, ${insp} Pakistan` } : {}),
    offers: vs.length > 1 ? vs.map(v => offer(v.price, `${v.ml} ml`)) : offer(priceOf(p)),
  };
};

// ---------- page meta ----------
export function homeMeta(site, products) {
  return {
    title: 'Aizen Notes | Long-Lasting Impression Perfumes in Lahore & Pakistan',
    description: 'Luxury impression perfumes inspired by Tom Ford, Creed and more — 40% oil concentration for all-day projection. Based in Lahore, free delivery across Pakistan.',
    path: '/',
    image: `${site}/hero-bottle.jpg`,
    schema: [
      organization(site),
      { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: site },
      {
        '@context': 'https://schema.org', '@type': 'ItemList', name: 'Aizen Notes perfumes',
        itemListElement: products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: site + productPath(p), name: p.name })),
      },
    ],
    body: `<h1>Aizen Notes — long-lasting impression perfumes in Lahore &amp; Pakistan</h1>
<p>Luxury perfumes inspired by designer scents, blended at a 40% oil concentration. Free delivery across Pakistan.</p>
${productListHtml(site, products)}`,
  };
}

export function shopMeta(site, products, who) {
  const label = who === 'men' ? "Men's" : who === 'women' ? "Women's" : '';
  const list = who ? products.filter(p => { const a = audience(p); return a === who || a === 'all'; }) : products;
  return {
    title: `${label ? label + ' ' : ''}Impression Perfumes in Pakistan – Inspired by Designer Scents | ${SITE_NAME}`,
    description: `Shop ${label ? label.toLowerCase() + ' ' : ''}long-lasting impression perfumes inspired by Tom Ford, Creed and other designer fragrances. 40% oil, free delivery in Lahore and all over Pakistan.`,
    path: who ? `/shop?for=${who}` : '/shop',
    image: imagesOf(list[0] || {})[0] || `${site}/hero-bottle.jpg`,
    schema: [{
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${label ? label + ' ' : ''}Perfumes`,
      url: site + (who ? `/shop?for=${who}` : '/shop'),
      mainEntity: { '@type': 'ItemList', itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: site + productPath(p), name: p.name })) },
    }],
    body: `<h1>${label ? esc(label) + ' ' : 'All '}impression perfumes</h1>${productListHtml(site, list)}`,
  };
}

export function productMeta(site, p) {
  const insp = inspirationOf(p.name);
  const title = insp
    ? `${baseName(p.name)} – ${insp} Impression Perfume | ${SITE_NAME}`
    : `${p.name} – Long-Lasting Perfume | ${SITE_NAME}`;
  const description = `${p.name}${insp ? ` — an impression of ${insp}` : ''}. Long-lasting 40% oil perfume, ${pkr(priceOf(p))} PKR. Free delivery in Lahore and all over Pakistan.`;
  const sizes = (Array.isArray(p.variants) ? p.variants : []).map(v => `${esc(v.ml)} ml — ${pkr(v.price)} PKR`).join(', ');
  const guide = scentGuideFor(p, priceOf(p));
  return {
    title, description,
    path: productPath(p),
    image: imagesOf(p)[0] || `${site}/hero-bottle.jpg`,
    type: 'product',
    schema: [
      productSchema(p, site),
      {
        '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: site + '/' },
          { '@type': 'ListItem', position: 2, name: 'Shop', item: site + '/shop' },
          { '@type': 'ListItem', position: 3, name: p.name, item: site + productPath(p) },
        ],
      },
      ...(guide ? [{
        '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: guide.faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      }] : []),
    ],
    body: `<h1>${esc(p.name)}</h1>
${insp ? `<p>An impression of ${esc(insp)} by Aizen Notes.</p>` : ''}
<p>Price: ${pkr(priceOf(p))} PKR${sizes ? ` (${sizes})` : ''}. ${Number(p.stock) > 0 ? 'In stock' : 'Out of stock'}. Free delivery across Pakistan.</p>
<p>${esc(plain(p.description, 1200))}</p>
${guide ? `<h2>${esc(guide.heading)}</h2>${guide.intro.map(t => `<p>${esc(t)}</p>`).join('')}
<h2>Frequently asked questions</h2>${guide.faqs.map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}` : ''}
${imagesOf(p).slice(0, 1).map(u => `<img src="${esc(u)}" alt="${esc(p.name)} – Aizen Notes perfume" width="600" height="750">`).join('')}`,
  };
}

// ---------- Journal (blog) ----------
export function journalMeta(site) {
  const posts = sortedPosts();
  return {
    title: 'Journal – Perfume Guides & Tips | Aizen Notes',
    description: 'Perfume guides from Aizen Notes: impression perfumes explained, scent guides for famous fragrances, and tips to make your perfume last longer.',
    path: '/journal',
    image: `${site}/hero-bottle.jpg`,
    schema: [{
      '@context': 'https://schema.org', '@type': 'Blog', name: 'Aizen Notes Journal', url: `${site}/journal`,
      publisher: { '@type': 'Organization', name: SITE_NAME, logo: { '@type': 'ImageObject', url: `${site}/logo.png` } },
      blogPost: posts.map(p => ({ '@type': 'BlogPosting', headline: p.title, url: site + postPath(p), datePublished: p.date })),
    }],
    body: `<h1>The Aizen Notes Journal</h1><p>Guides, scent stories and tips about impression perfumes in Pakistan.</p>
<ul>${posts.map(p => `<li><a href="${site}${postPath(p)}">${esc(p.title)}</a> — ${esc(p.description)}</li>`).join('')}</ul>`,
  };
}

export function journalPostMeta(site, post, products = []) {
  const byId = Object.fromEntries(products.map(p => [Number(p.id), p]));
  const link = (id) => (byId[id] ? site + productPath(byId[id]) : `${site}/product/${id}`);
  const url = site + postPath(post);
  const img = (post.products || []).map(id => byId[id] && imagesOf(byId[id])[0]).find(Boolean) || `${site}/hero-bottle.jpg`;
  return {
    title: `${post.title} | ${SITE_NAME}`,
    description: post.description,
    path: postPath(post),
    image: img,
    type: 'article',
    schema: [
      {
        '@context': 'https://schema.org', '@type': 'BlogPosting',
        headline: post.title, description: post.description, image: [img], url,
        mainEntityOfPage: url, datePublished: post.date, dateModified: post.updated || post.date,
        author: { '@type': 'Organization', name: SITE_NAME, url: site },
        publisher: { '@type': 'Organization', name: SITE_NAME, logo: { '@type': 'ImageObject', url: `${site}/logo.png` } },
      },
      {
        '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: site + '/' },
          { '@type': 'ListItem', position: 2, name: 'Journal', item: `${site}/journal` },
          { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
      },
      ...(post.faqs?.length ? [{
        '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: post.faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      }] : []),
    ],
    body: `<article><h1>${esc(post.title)}</h1><p>By Aizen Notes · ${esc(formatDate(post.date))}</p>
${postBodyHtml(post, link)}
${post.faqs?.length ? `<h2>Frequently asked questions</h2>${post.faqs.map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}` : ''}</article>`,
  };
}

const productListHtml = (site, products) => `<ul>${products.map(p => {
  const insp = inspirationOf(p.name);
  return `<li><a href="${site}${productPath(p)}">${esc(p.name)}</a>${insp ? ` — ${esc(insp)} impression` : ''} — ${pkr(priceOf(p))} PKR</li>`;
}).join('')}</ul>`;

// ---------- HTML injection ----------
export function renderPage(html, meta, site) {
  const url = site + meta.path;
  const head = [
    `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta name="twitter:title" content="${esc(meta.title)}">`,
    `<meta name="twitter:description" content="${esc(meta.description)}">`,
    `<meta name="twitter:image" content="${esc(meta.image)}">`,
    ...(meta.schema || []).map(jsonLd),
  ].join('\n');

  return new HTMLRewriter()
    .on('title', { element(e) { e.setInnerContent(meta.title); } })
    .on('meta[name="description"]', { element(e) { e.setAttribute('content', meta.description); } })
    .on('meta[property="og:title"]', { element(e) { e.setAttribute('content', meta.title); } })
    .on('meta[property="og:description"]', { element(e) { e.setAttribute('content', meta.description); } })
    .on('meta[property="og:image"]', { element(e) { e.setAttribute('content', meta.image); } })
    .on('meta[property="og:type"]', { element(e) { e.setAttribute('content', meta.type || 'website'); } })
    .on('head', { element(e) { e.append(head, { html: true }); } })
    // Readable text for search engines; React replaces it as soon as the app loads
    .on('div#root', { element(e) { e.setInnerContent(`<div style="max-width:960px;margin:0 auto;padding:40px 20px;font-family:sans-serif">${meta.body || ''}</div>`, { html: true }); } })
    .transform(html);
}

// ---------- sitemap / robots / llms ----------
export function sitemapXml(site, products) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: '/', pri: '1.0', freq: 'weekly', mod: today },
    { loc: '/shop', pri: '0.9', freq: 'weekly', mod: today },
    { loc: '/shop?for=men', pri: '0.8', freq: 'weekly', mod: today },
    { loc: '/shop?for=women', pri: '0.8', freq: 'weekly', mod: today },
    { loc: '/journal', pri: '0.7', freq: 'weekly', mod: (sortedPosts()[0] || {}).date || today },
    ...POSTS.map(p => ({ loc: postPath(p), pri: '0.7', freq: 'monthly', mod: p.updated || p.date })),
    ...products.map(p => ({ loc: productPath(p), pri: '0.8', freq: 'weekly', mod: (p.created_at ? new Date(p.created_at) : new Date()).toISOString().slice(0, 10), img: imagesOf(p) })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map(u => `  <url>
    <loc>${esc(site + u.loc)}</loc>
    <lastmod>${u.mod}</lastmod>
    <changefreq>${u.freq}</changefreq>
    <priority>${u.pri}</priority>${(u.img || []).slice(0, 5).map(i => `
    <image:image><image:loc>${esc(i)}</image:loc></image:image>`).join('')}
  </url>`).join('\n')}
</urlset>`;
}

export const robotsTxt = (site) => `User-agent: *
Allow: /
Disallow: /admin
Disallow: /cart
Disallow: /checkout
Allow: /api/products
Disallow: /api/

Sitemap: ${site}/sitemap.xml
`;

export function llmsTxt(site, products) {
  return `# Aizen Notes

> Aizen Notes is a perfume brand based in Lahore, Pakistan. It makes long-lasting impression perfumes (fragrances inspired by well-known designer scents) with a 40% oil concentration, and delivers free across Pakistan. Website: ${site} · Instagram: ${INSTAGRAM}

## Perfumes
${products.map(p => {
  const insp = inspirationOf(p.name);
  return `- [${p.name}](${site}${productPath(p)}): ${insp ? `impression of ${insp}, ` : ''}${pkr(priceOf(p))} PKR${Number(p.stock) > 0 ? '' : ' (out of stock)'}`;
}).join('\n')}

## Guides
${sortedPosts().map(p => `- [${p.title}](${site}${postPath(p)}): ${p.description}`).join('\n')}

## Shop
- [All perfumes](${site}/shop)
- [Perfumes for men](${site}/shop?for=men)
- [Perfumes for women](${site}/shop?for=women)

Aizen Notes is not affiliated with the brands whose names describe each scent's inspiration.
`;
}

export { DEFAULT_SITE };
