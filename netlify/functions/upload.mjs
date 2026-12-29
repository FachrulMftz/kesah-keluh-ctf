import { readStage, json, cookie, safe } from '../lib/util.mjs';

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX = 2 * 1024 * 1024;

async function handler(req) {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  if (readStage(req) < 1) return json({ error: 'Sesi tidak valid.' }, 401);

  if (!(req.headers.get('content-type') || '').startsWith('image/png')) {
    return json({ error: 'Berkas harus berformat PNG.' }, 415);
  }

  const buf = Buffer.from(await req.arrayBuffer());
  if (buf.length > MAX) return json({ error: 'Ukuran maksimal 2 MB.' }, 413);
  if (buf.length < 8 || !buf.subarray(0, 8).equals(PNG_SIG)) {
    return json({ error: 'Signature PNG tidak valid.' }, 400);
  }

  // Gambar hanya divalidasi, tidak disimpan.
  return json({ ok: true }, 200, { 'set-cookie': cookie(2) });
};

export default safe(handler);

export const config = { path: '/api/upload' };
