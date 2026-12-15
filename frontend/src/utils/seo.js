// SEO helpers shared by pages (the Cloudflare Worker sends the same titles in the first HTML)
import { originalFor } from '../data/scentGuides';

export const SITE_URL = 'https://aizennotes.com';
export const SITE_NAME = 'Aizen Notes';

export const slugify = (s = '') => String(s).toLowerCase()
  .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70);

export const productPath = (p) => `/product/${p.id}-${slugify(p.name)}`;

// "Inspired by Tuscan Leather" -> "Tom Ford Tuscan Leather" (so people searching the original name find us)
const HOUSES = [
  [/tuscan leather/i, 'Tom Ford Tuscan Leather'],
  [/oud wood/i, 'Tom Ford Oud Wood'],
  [/aventus/i, 'Creed Aventus'],
  [/bomb\s?shell/i, "Victoria's Secret Bombshell"],
  [/burberry/i, null],
  [/ysl|yves saint laurent|myslf|myself/i, null],
];
export const inspirationOf = (name = '') => {
  const m = name.match(/inspired by\s+(.+)$/i);
  if (!m) return '';
  const raw = m[1].replace(/\s+/g, ' ').trim();
  const orig = originalFor(raw);
  if (orig) return orig;
  for (const [re, full] of HOUSES) if (re.test(raw)) return full || raw;
  return raw;
};
export const baseName = (name = '') => name.replace(/\s*[-–—]?\s*inspired by.*$/i, '').trim() || name;

export const productTitle = (p) => {
  const insp = inspirationOf(p.name);
  return insp
    ? `${baseName(p.name)} – ${insp} Impression Perfume | ${SITE_NAME}`
    : `${p.name} – Long-Lasting Perfume | ${SITE_NAME}`;
};

export function setSeo({ title, description, path }) {
  if (title) document.title = title;
  const set = (sel, attr, val) => { const el = document.head.querySelector(sel); if (el && val) el.setAttribute(attr, val); };
  set('meta[name="description"]', 'content', description);
  set('meta[property="og:title"]', 'content', title);
  set('meta[property="og:description"]', 'content', description);
  if (path) {
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link); }
    link.href = SITE_URL + path;
  }
}
