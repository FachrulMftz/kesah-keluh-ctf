import { FLAG1, same, json, cookie, safe } from '../lib/util.mjs';

async function handler(req) {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  let body;
  try { body = await req.json(); } catch { return json({ error: 'Permintaan tidak valid.' }, 400); }

  const flag = String(body.flag || '').trim().slice(0, 200);
  if (!same(flag, FLAG1())) return json({ error: 'ACCESS DENIED. Flag tidak valid.' }, 401);

  return json({ ok: true }, 200, { 'set-cookie': cookie(1) });
};

export default safe(handler);

export const config = { path: '/api/gate' };
