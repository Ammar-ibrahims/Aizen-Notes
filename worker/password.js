// Admin password hashing that fits Cloudflare's free CPU budget.
// New format: pbkdf2$<iterations>$<saltB64>$<hashB64>  (SHA-256, Web Crypto — runs natively, very fast)
// Old bcrypt hashes ($2a$/$2b$) still work once and are upgraded to PBKDF2 on the next successful login.

const ITERATIONS = 20000;
const enc = new TextEncoder();
const toB64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function derive(password, salt, iterations) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
}

export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const bits = await derive(password, salt, ITERATIONS);
  return `pbkdf2$${ITERATIONS}$${toB64(salt)}$${toB64(bits)}`;
}

const timingSafeEqual = (a, b) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
};

// Returns { ok, needsUpgrade }
export async function verifyPassword(password, stored) {
  if (!stored) return { ok: false };
  if (stored.startsWith('pbkdf2$')) {
    const [, iter, saltB64, hashB64] = stored.split('$');
    const bits = new Uint8Array(await derive(password, fromB64(saltB64), Number(iter)));
    return { ok: timingSafeEqual(bits, fromB64(hashB64)), needsUpgrade: false };
  }
  if (/^\$2[aby]\$/.test(stored)) {
    const bcrypt = (await import('bcryptjs')).default;
    const ok = await bcrypt.compare(password, stored);
    return { ok, needsUpgrade: ok };
  }
  return { ok: false };
}
