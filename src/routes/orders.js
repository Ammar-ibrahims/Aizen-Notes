const express = require('express');
const router = express.Router();
const pool = require('../db');
const authMiddleware = require('../middleware/authMiddleware');
const { sendOrderEmail } = require('../services/emailService');
const { sendAdminWhatsAppAlert } = require('../services/whatsappService');

// Wait for a promise, but give up after `ms` so the function never hangs
const withTimeout = (promise, ms, label) =>
  Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(`${label} timed out`)), ms)),
  ]);

router.post('/', async (req, res) => {
  const { customer_name, customer_email, city, state, address, phone_number, items } = req.body;
  if (!customer_name || !customer_email || !city || !state || !address || !phone_number || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Missing required shipping fields' });
  }

  const client = await pool.connect();
  let order;
  let itemsWithNames = [];
  try {
    // Look up real prices from the database (never trust prices sent by the browser)
    const productIds = [...new Set(items.map(i => parseInt(i.product_id, 10)))];
    const { rows: products } = await client.query(
      'SELECT id, name, price, variants FROM products WHERE id = ANY($1::int[]) AND is_deleted = false',
      [productIds]
    );
    const byId = new Map(products.map(p => [p.id, p]));

    const pricedItems = [];
    for (const item of items) {
      const product = byId.get(parseInt(item.product_id, 10));
      const quantity = parseInt(item.quantity, 10);
      if (!product || !quantity || quantity < 1) {
        return res.status(400).json({ error: 'One of the products in your cart is no longer available.' });
      }
      let price = Number(product.price);
      const variants = Array.isArray(product.variants) ? product.variants : [];
      if (item.variant_ml != null && variants.length > 0) {
        const v = variants.find(v => String(v.ml) === String(item.variant_ml));
        if (!v) return res.status(400).json({ error: `Selected size for ${product.name} is no longer available.` });
        price = Number(v.price);
      }
      pricedItems.push({ product_id: product.id, name: product.name, quantity, price, variant_ml: item.variant_ml ?? null });
    }

    const totalAmount = pricedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    await client.query('BEGIN');
    const orderResult = await client.query(
      'INSERT INTO orders (customer_name, customer_email, city, state, address, phone_number, total_amount) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [customer_name, customer_email, city, state, address, phone_number, totalAmount]
    );
    order = orderResult.rows[0];

    for (const item of pricedItems) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price, variant_ml) VALUES ($1, $2, $3, $4, $5)',
        [order.id, item.product_id, item.quantity, item.price, item.variant_ml]
      );
    }
    await client.query('COMMIT');
    itemsWithNames = pricedItems;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error(err);
    return res.status(500).json({ error: 'Failed to place order' });
  } finally {
    client.release();
  }

  // Send email + WhatsApp before replying (on Netlify, work after the reply can be cut off)
  const results = await Promise.allSettled([
    withTimeout(sendOrderEmail(order, itemsWithNames), 6000, 'Email'),
    withTimeout(sendAdminWhatsAppAlert(order, itemsWithNames), 6000, 'WhatsApp'),
  ]);
  results.forEach((r, i) => {
    if (r.status === 'rejected') console.error(i === 0 ? 'Email error:' : 'WhatsApp error:', r.reason?.message || r.reason);
  });

  res.status(201).json({ message: 'Order placed successfully', order });
});

// Admin only: orders for one customer email
router.get('/customer/:email', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.*, json_agg(json_build_object('product_id', oi.product_id, 'quantity', oi.quantity, 'price', oi.price, 'name', p.name, 'variant_ml', oi.variant_ml)) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE o.customer_email = $1
       GROUP BY o.id ORDER BY o.created_at DESC`,
      [req.params.email]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});


// Admin only: Get all global orders
router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.*, 
        COALESCE(
          json_agg(
            json_build_object('product_id', oi.product_id, 'quantity', oi.quantity, 'price', oi.price, 'name', p.name, 'variant_ml', oi.variant_ml)
          ) FILTER (WHERE oi.id IS NOT NULL), '[]'
        ) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.id
       GROUP BY o.id ORDER BY o.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching orders' });
  }
});

// Admin only: Get highly descriptive single order detail
router.get('/detail/:id', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.*, 
        COALESCE(
          json_agg(
            json_build_object('product_id', oi.product_id, 'quantity', oi.quantity, 'price', oi.price, 'name', p.name, 'variant_ml', oi.variant_ml)
          ) FILTER (WHERE oi.id IS NOT NULL), '[]'
        ) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE o.id = $1
       GROUP BY o.id`,
       [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Order not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching order details' });
  }
});

// Admin only: Update order status
router.put('/:id/status', authMiddleware, async (req, res) => {
  const { status } = req.body;
  if (!status) return res.status(400).json({ error: 'Status is required' });
  
  try {
    const result = await pool.query(
      'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Order not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update status' });
  }
});

module.exports = router;
