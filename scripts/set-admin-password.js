// Change the admin password.
// Usage (from the project folder):  node scripts/set-admin-password.js admin "MyNewStrongPassword"
require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../src/db');

(async () => {
  const [username, password] = process.argv.slice(2);
  if (!username || !password || password.length < 8) {
    console.log('Usage: node scripts/set-admin-password.js <username> "<new password, 8+ characters>"');
    process.exit(1);
  }
  const hash = await bcrypt.hash(password, 10);
  const res = await pool.query(
    `INSERT INTO admins (username, password_hash) VALUES ($1, $2)
     ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash RETURNING id`,
    [username, hash]
  );
  console.log(`Password set for "${username}" (admin id ${res.rows[0].id}).`);
  await pool.end();
})().catch((e) => { console.error('Failed:', e.message); process.exit(1); });
