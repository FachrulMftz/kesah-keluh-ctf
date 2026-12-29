import crypto from 'node:crypto';

// Abaikan spasi tak sengaja dan nilai contoh dari .env.example
const env = (k) => { const v = (process.env[k] || '').trim(); return v.startsWith('ganti-') ? '' : v; };

export const FLAG1 = () => env('FLAG_1') || 'RKSUDINUS{r0b0ts_txt_1s_n0t_4_s3cur1ty_c0ntr0l}';
export const FLAG2 = () => env('FLAG_2') || 'RKSUDINUS{upl04d_d1r_0p3n_s0_wh0_1s_w4tch1ng_wh0}';
export const ANGKATAN = ['2023', '2024', '2025', '2026'];

function secret() {
  if (!env('SESSION_SECRET')) throw new Error('SESSION_SECRET belum diatur');
  return env('SESSION_SECRET');
}

const mac = (payload) => crypto.createHmac('sha256', secret()).update(payload).digest('base64url');

// Token bertanda tangan: menyimpan tahap yang sudah dilewati (1 = flag 1, 2 = PNG diunggah)
export function cookie(stage) {
  const payload = Buffer.from(JSON.stringify({ s: stage, e: Date.now() + 3600 * 1000 })).toString('base64url');
  return `rks=${payload}.${mac(payload)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=3600`;
}

export function readStage(req) {
  const m = (req.headers.get('cookie') || '').match(/(?:^|;\s*)rks=([^;]+)/);
  if (!m) return 0;
  const [payload, sig] = m[1].split('.');
  if (!payload || !sig) return 0;
  const a = Buffer.from(sig);
  const b = Buffer.from(mac(payload));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return 0;
  try {
    const d = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return d.e > Date.now() ? d.s : 0;
  } catch {
    return 0;
  }
}

export function same(a, b) {
  const h = (x) => crypto.createHash('sha256').update(String(x)).digest();
  return crypto.timingSafeEqual(h(a), h(b));
}

export const json = (obj, status = 200, headers = {}) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });

export const safe = (fn) => async (req, ctx) => {
  try {
    return await fn(req, ctx);
  } catch (e) {
    console.error('Function error:', e);
    const known = /SESSION_SECRET/.test(e?.message) ? e.message : 'cek Function logs';
    return json({ error: 'Server error: ' + known }, 500);
  }
};
