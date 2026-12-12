const express = require('express');
const cors = require('cors');
const compression = require('compression');
require('dotenv').config();
const pool = require('./db');

const productsRouter = require('./routes/products');
const cartRouter = require('./routes/cart');
const ordersRouter = require('./routes/orders');
const authRouter = require('./routes/authRoutes');

const app = express();

// On Netlify, requests may arrive as /.netlify/functions/api/... — normalise them to /api/...
app.use((req, res, next) => {
  const fnPrefix = '/.netlify/functions/api';
  if (req.url.startsWith(fnPrefix)) {
    req.url = '/api' + (req.url.slice(fnPrefix.length) || '/');
  }
  next();
});

const corsOptions = {
  origin: [
    'http://localhost:5000',
    'http://localhost:5001',
    'http://localhost:8888',
    'https://www.aizennotes.com',
    'https://aizennotes.com',
    /\.netlify\.app$/,
    /\.vercel\.app$/,
  ],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' }));
app.use(compression());

// Never cache dynamic API responses
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  next();
});

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected', message: 'Aizen Notes API is perfectly healthy' });
  } catch (err) {
    console.error('HEALTH CHECK FAILED:', err.message);
    res.status(500).json({ status: 'error', database: 'disconnected' });
  }
});

app.use('/api/products', productsRouter);
app.use('/api/cart', cartRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/auth', authRouter);

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

module.exports = app;
