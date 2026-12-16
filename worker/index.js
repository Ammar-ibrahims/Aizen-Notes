// Aizen Notes API on Cloudflare Workers.
// Same routes as the old Express backend; the website files are served by Cloudflare as static assets.
import { Hono } from 'hono';
import { sign, verify } from 'hono/jwt';
import { Client } from 'pg';
import { hashPassword, verifyPassword } from './password.js';
import { sendOrderEmail, sendAdminWhatsAppAlert } from './notify.js';
import { DEFAULT_SITE, homeMeta, shopMeta, productMeta, renderPage, sitemapXml, robotsTxt, llmsTxt, productPath, slugify, journalMeta, journalPostMeta } from './seo.js';
import { findPost } from '../frontend/src/data/journal.js';

const app = new Hono();

// ---------- helpers ----------
async function withDb(c, fn) {
  const url = c.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  const local = /@(localhost|127\.0\.0\.1)/.test(url);
  const client = new Client({ connectionString: url, ssl: local ? false : { rejectUnauthorized: false } });
  await client.connect();
  try {
    return await fn(client);
  } finally {
    c.executionCtx.waitUntil(client.end().catch(() => {}));
  }
}

const jwtSecret = (c) => {
  const s = c.env.JWT_SECRET;
  if (!s || s.length < 16) throw new Error('JWT_SECRET is missing or too short');
  return s;
};

const requireAdmin = async (c, next) => {
  const token = (c.req.header('Authorization') || '').replace('Bearer ', '');
  if (!token) return c.json({ error: 'Access denied. No token provided.' }, 401);
  try {
    c.set('admin', await verify(token, jwtSecret(c), 'HS256'));
  } catch {
    return c.json({ error: 'Invalid or expired token.' }, 401);
  }
  await next();
};

const ORDER_SELECT = `SELECT o.*,
  COALESCE(json_agg(json_build_object('product_id', oi.product_id, 'quantity', oi.quantity, 'price', oi.price, 'name', p.name, 'variant_ml', oi.variant_ml))
    FILTER (WHERE oi.id IS NOT NULL), '[]') AS items
  FROM orders o
  LEFT JOIN order_items oi ON o.id = oi.order_id
  LEFT JOIN products p ON oi.product_id = p.id`;

// www.aizennotes.com -> aizennotes.com (one address is better for Google)
app.use('*', async (c, next) => {
  const url = new URL(c.req.url);
  if (url.hostname.startsWith('www.')) {
    url.hostname = url.hostname.slice(4);
    return c.redirect(url.toString(), 301);
  }
  await next();
});

app.use('/api/*', async (c, next) => {
  await next();
  c.header('Cache-Control', 'no-store');
});

app.onError((err, c) => {
  console.error(err);
  return c.json({ error: 'Server error' }, 500);
});

// ---------- health ----------
app.get('/api/health', async (c) => {
  try {
    await withDb(c, (db) => db.query('SELECT 1'));
    return c.json({ status: 'ok', database: 'connected', message: 'Aizen Notes API is perfectly healthy' });
  } catch (e) {
    console.error('HEALTH CHECK FAILED:', e.message);
    return c.json({ status: 'error', database: 'disconnected' }, 500);
  }
});

// ---------- products ----------
app.get('/api/products', async (c) => {
  const category = c.req.query('category');
  const rows = await withDb(c, async (db) => (category
    ? await db.query('SELECT * FROM products WHERE category = $1 AND is_deleted = false ORDER BY created_at DESC', [category])
    : await db.query('SELECT * FROM products WHERE is_deleted = false ORDER BY created_at DESC')).rows);
  return c.json(rows);
});

app.get('/api/products/:id', async (c) => {
  const rows = await withDb(c, async (db) => (await db.query('SELECT * FROM products WHERE id = $1 AND is_deleted = false', [c.req.param('id')])).rows);
  if (!rows.length) return c.json({ error: 'Product not found' }, 404);
  return c.json(rows[0]);
});

const productValues = (b) => [b.name, b.description, b.price, b.category, b.image_url, Array.isArray(b.images) ? b.images : [], b.stock, JSON.stringify(Array.isArray(b.variants) ? b.variants : [])];

app.post('/api/products', requireAdmin, async (c) => {
  const b = await c.req.json();
  const rows = await withDb(c, async (db) => (await db.query(
    'INSERT INTO products (name, description, price, category, image_url, images, stock, variants) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
    productValues(b))).rows);
  return c.json(rows[0], 201);
});

app.put('/api/products/:id', requireAdmin, async (c) => {
  const b = await c.req.json();
  const rows = await withDb(c, async (db) => (await db.query(
    'UPDATE products SET name = $1, description = $2, price = $3, category = $4, image_url = $5, images = $6, stock = $7, variants = $8 WHERE id = $9 RETURNING *',
    [...productValues(b), c.req.param('id')])).rows);
  if (!rows.length) return c.json({ error: 'Product not found' }, 404);
  return c.json(rows[0]);
});

app.delete('/api/products/:id', requireAdmin, async (c) => {
  // Soft delete keeps past orders intact
  const rows = await withDb(c, async (db) => (await db.query('UPDATE products SET is_deleted = true WHERE id = $1 RETURNING id', [c.req.param('id')])).rows);
  if (!rows.length) return c.json({ error: 'Product not found' }, 404);
  return c.json({ message: 'Product deleted successfully' });
});

// ---------- cart (kept for compatibility) ----------
app.get('/api/cart', (c) => c.json({ message: 'Cart is managed client-side via localStorage' }));

// ---------- auth ----------
app.post('/api/auth/login', async (c) => {
  const { username, password } = await c.req.json().catch(() => ({}));
  if (!username || !password) return c.json({ error: 'Please submit both a username and password.' }, 400);
  return withDb(c, async (db) => {
    const { rows } = await db.query('SELECT * FROM admins WHERE username = $1', [username]);
    const admin = rows[0];
    const { ok, needsUpgrade } = admin ? await verifyPassword(password, admin.password_hash) : { ok: false };
    if (!ok) return c.json({ error: 'Invalid credentials.' }, 400);
    if (needsUpgrade) {
      await db.query('UPDATE admins SET password_hash = $1 WHERE id = $2', [await hashPassword(password), admin.id]);
    }
    const user = { id: admin.id, username: admin.username };
    const now = Math.floor(Date.now() / 1000);
    const token = await sign({ admin: user, iat: now, exp: now + 12 * 3600 }, jwtSecret(c), 'HS256');
    return c.json({ token, user });
  });
});

// ---------- orders ----------
const withTimeout = (p, ms, label) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(`${label} timed out`)), ms))]);

app.post('/api/orders', async (c) => {
  const { customer_name, customer_email, city, state, address, phone_number, items } = await c.req.json().catch(() => ({}));
  if (!customer_name || !customer_email || !city || !state || !address || !phone_number || !Array.isArray(items) || items.length === 0) {
    return c.json({ error: 'Missing required shipping fields' }, 400);
  }

  const result = await withDb(c, async (db) => {
    // Real prices from the database — never trust prices sent by the browser
    const ids = [...new Set(items.map(i => parseInt(i.product_id, 10)))];
    const { rows: products } = await db.query('SELECT id, name, price, variants FROM products WHERE id = ANY($1::int[]) AND is_deleted = false', [ids]);
    const byId = new Map(products.map(p => [p.id, p]));
    const priced = [];
    for (const item of items) {
      const product = byId.get(parseInt(item.product_id, 10));
      const quantity = parseInt(item.quantity, 10);
      if (!product || !quantity || quantity < 1) return { error: 'One of the products in your cart is no longer available.' };
      let price = Number(product.price);
      const variants = Array.isArray(product.variants) ? product.variants : [];
      if (item.variant_ml != null && variants.length) {
        const v = variants.find(v => String(v.ml) === String(item.variant_ml));
        if (!v) return { error: `Selected size for ${product.name} is no longer available.` };
        price = Number(v.price);
      }
      priced.push({ product_id: product.id, name: product.name, quantity, price, variant_ml: item.variant_ml ?? null });
    }
    const total = priced.reduce((s, i) => s + i.price * i.quantity, 0);

    try {
      await db.query('BEGIN');
      const { rows: [order] } = await db.query(
        'INSERT INTO orders (customer_name, customer_email, city, state, address, phone_number, total_amount) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
        [customer_name, customer_email, city, state, address, phone_number, total]);
      for (const i of priced) {
        await db.query('INSERT INTO order_items (order_id, product_id, quantity, price, variant_ml) VALUES ($1, $2, $3, $4, $5)', [order.id, i.product_id, i.quantity, i.price, i.variant_ml]);
      }
      await db.query('COMMIT');
      return { order, priced };
    } catch (e) {
      await db.query('ROLLBACK').catch(() => {});
      throw e;
    }
  });

  if (result.error) return c.json({ error: result.error }, 400);

  // Notifications run after the reply is sent (waitUntil keeps the Worker alive for them)
  const { order, priced } = result;
  c.executionCtx.waitUntil(Promise.allSettled([
    withTimeout(sendOrderEmail(c.env, order, priced), 20000, 'Email'),
    withTimeout(sendAdminWhatsAppAlert(c.env, order, priced), 15000, 'WhatsApp'),
  ]).then(rs => rs.forEach((r, i) => r.status === 'rejected' && console.error(i ? 'WhatsApp error:' : 'Email error:', r.reason?.message || r.reason))));

  return c.json({ message: 'Order placed successfully', order }, 201);
});

app.get('/api/orders', requireAdmin, async (c) => {
  const rows = await withDb(c, async (db) => (await db.query(`${ORDER_SELECT} GROUP BY o.id ORDER BY o.created_at DESC`)).rows);
  return c.json(rows);
});

app.get('/api/orders/detail/:id', requireAdmin, async (c) => {
  const rows = await withDb(c, async (db) => (await db.query(`${ORDER_SELECT} WHERE o.id = $1 GROUP BY o.id`, [c.req.param('id')])).rows);
  if (!rows.length) return c.json({ error: 'Order not found' }, 404);
  return c.json(rows[0]);
});

app.get('/api/orders/customer/:email', requireAdmin, async (c) => {
  const rows = await withDb(c, async (db) => (await db.query(`${ORDER_SELECT} WHERE o.customer_email = $1 GROUP BY o.id ORDER BY o.created_at DESC`, [c.req.param('email')])).rows);
  return c.json(rows);
});

app.put('/api/orders/:id/status', requireAdmin, async (c) => {
  const { status } = await c.req.json().catch(() => ({}));
  if (!status) return c.json({ error: 'Status is required' }, 400);
  const rows = await withDb(c, async (db) => (await db.query('UPDATE orders SET status = $1 WHERE id = $2 RETURNING *', [status, c.req.param('id')])).rows);
  if (!rows.length) return c.json({ error: 'Order not found' }, 404);
  return c.json(rows[0]);
});

app.all('/api/*', (c) => c.json({ error: 'Not found' }, 404));

// ---------- SEO pages (first HTML that Google sees) ----------
const siteUrl = (c) => (c.env.SITE_URL || DEFAULT_SITE).replace(/\/$/, '');
const allProducts = (c) => withDb(c, async (db) => (await db.query('SELECT * FROM products WHERE is_deleted = false ORDER BY created_at DESC')).rows);
const indexHtml = (c) => c.env.ASSETS.fetch(new Request(new URL('/', c.req.url)));

async function cachedPage(c, build) {
  const cache = caches.default;
  // The cache key includes the current build's index.html version, so a new deploy never
  // serves old HTML that points to JavaScript files that no longer exist.
  const idxText = await (await indexHtml(c)).text();
  const version = (idxText.match(/assets\/index-([\w-]+)\.js/) || [])[1] || String(idxText.length);
  const u = new URL(c.req.url);
  u.searchParams.set('__build', version);
  const key = new Request(u.toString(), { method: 'GET' });
  const hit = await cache.match(key);
  if (hit) return hit;
  let res;
  try {
    res = await build();
  } catch (e) {
    console.error('SEO render failed, serving plain page:', e.message);
    return indexHtml(c);
  }
  if (res.status === 200) {
    res = new Response(res.body, res);
    res.headers.set('Cache-Control', 'public, max-age=0, s-maxage=300');
    c.executionCtx.waitUntil(cache.put(key, res.clone()));
  }
  return res;
}

const htmlResponse = (body, status = 200) => new Response(body, { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } });

app.get('/', (c) => cachedPage(c, async () => {
  const [products, html] = await Promise.all([allProducts(c), indexHtml(c)]);
  return htmlResponse(renderPage(html, homeMeta(siteUrl(c), products), siteUrl(c)).body);
}));

app.get('/shop', (c) => cachedPage(c, async () => {
  const who = ['men', 'women'].includes(c.req.query('for')) ? c.req.query('for') : null;
  const [products, html] = await Promise.all([allProducts(c), indexHtml(c)]);
  return htmlResponse(renderPage(html, shopMeta(siteUrl(c), products, who), siteUrl(c)).body);
}));

app.get('/product/:slug', (c) => cachedPage(c, async () => {
  const id = parseInt(c.req.param('slug'), 10);
  const html = await indexHtml(c);
  if (!id) return htmlResponse(html.body, 404);
  const rows = await withDb(c, async (db) => (await db.query('SELECT * FROM products WHERE id = $1 AND is_deleted = false', [id])).rows);
  if (!rows.length) return htmlResponse(html.body, 404);
  const p = rows[0];
  const want = productPath(p);
  if (new URL(c.req.url).pathname !== want) return c.redirect(want, 301); // old /product/17 links -> /product/17-name
  return htmlResponse(renderPage(html, productMeta(siteUrl(c), p), siteUrl(c)).body);
}));

app.get('/journal', (c) => cachedPage(c, async () => {
  const html = await indexHtml(c);
  return htmlResponse(renderPage(html, journalMeta(siteUrl(c)), siteUrl(c)).body);
}));

app.get('/journal/:slug', (c) => cachedPage(c, async () => {
  const html = await indexHtml(c);
  const post = findPost(c.req.param('slug'));
  if (!post) return htmlResponse(html.body, 404);
  let products = [];
  try { products = await allProducts(c); } catch (e) { console.error('journal products:', e.message); }
  return htmlResponse(renderPage(html, journalPostMeta(siteUrl(c), post, products), siteUrl(c)).body);
}));

// Old website links (e.g. /products/pulse-for-him, /collections/all) -> matching new page, so they keep their Google value
app.get('/products/:handle', async (c) => {
  const words = (c.req.param('handle') || '').toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2 && !['for', 'him', 'her', 'the', 'and', 'inspired'].includes(w));
  let best = null, score = 0;
  try {
    for (const p of await allProducts(c)) {
      const name = slugify(p.name).split('-');
      const head = slugify(p.name.replace(/\s*[-–—]?\s*inspired by.*$/i, '')).split('-');
      const sc = words.reduce((n, w) => n + (head.includes(w) ? 3 : name.includes(w) ? 1 : 0), 0);
      if (sc > score) { score = sc; best = p; }
    }
  } catch (e) { console.error('old link lookup failed:', e.message); }
  return c.redirect(best ? productPath(best) : '/shop', 301);
});
app.get('/collections/*', (c) => c.redirect('/shop', 301));

app.get('/sitemap.xml', async (c) => new Response(sitemapXml(siteUrl(c), await allProducts(c)), { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } }));
app.get('/robots.txt', (c) => new Response(robotsTxt(siteUrl(c)), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
app.get('/llms.txt', async (c) => new Response(llmsTxt(siteUrl(c), await allProducts(c)), { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } }));

// Anything else the Worker receives: hand it to the static site
app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw));

export default app;
