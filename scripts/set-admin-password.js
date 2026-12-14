// Change the admin password (works with the Cloudflare backend).
// Usage (from the project folder):  node scripts/set-admin-password.js admin "MyNewStrongPassword"
require('dotenv').config();
const crypto = require('crypto');
const { Client } = require('pg');

// Same format the Cloudflare Worker checks: pbkdf2$<iterations>$<saltB64>$<hashB64> (SHA-256)
const hashPassword = (password) => {
  const iterations = 20000;
  const salt = crypto.randomBytes(16);
  const hash = crypto.pbkdf2Sync(password, salt, iterations, 32, 'sha256');
  return `pbkdf2$${iterations}$${salt.toString('base64')}$${hash.toString('base64')}`;
};

(async () => {
  const [username, password] = process.argv.slice(2);
  if (!username || !password || password.length < 8) {
    console.log('Usage: node scripts/set-admin-password.js <username> "<new password, 8+ characters>"');
    process.exit(1);
  }
  const url = (process.env.DATABASE_URL || '').trim();
  if (!url) { console.log('DATABASE_URL is missing in .env'); process.exit(1); }
  const client = new Client({ connectionString: url, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false } });
  await client.connect();
  const res = await client.query(
    `INSERT INTO admins (username, password_hash) VALUES ($1, $2)
     ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash RETURNING id`,
    [username, hashPassword(password)]
  );
  console.log(`Password set for "${username}" (admin id ${res.rows[0].id}).`);
  await client.end();
})().catch((e) => { console.error('Failed:', e.message); process.exit(1); });
