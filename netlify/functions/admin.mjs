import { same, json, safe } from '../lib/util.mjs';
import { listAspirasi } from '../lib/store.mjs';
import { xlsx, docx } from '../lib/export.mjs';

// GET /api/admin[?format=xlsx|docx]  header: Authorization: Bearer <ADMIN_TOKEN>
const MIME = {
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};
const wib = (d) => new Date(d).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB';

async function handler(req) {
  const token = (process.env.ADMIN_TOKEN || '').trim();
  if (token.length < 16 || token.startsWith('ganti-')) return json({ error: 'ADMIN_TOKEN belum diatur (minimal 16 karakter).' }, 404);
  if (req.method !== 'GET') return json({ error: 'Method not allowed' }, 405);

  const given = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!given || !same(given, token)) return json({ error: 'Token salah.' }, 401);

  const all = await listAspirasi();
  const items = [...all.database, ...all.blobs].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  // Jangan diam-diam mengekspor data yang tidak lengkap.
  const warnings = all.errors.filter((e) => !(e.startsWith('database:') && /has not been configured/i.test(e)));
  const format = new URL(req.url).searchParams.get('format');

  if (!Object.hasOwn(MIME, format || '')) return json({ items, warnings });
  if (warnings.length) return json({ error: 'Sebagian penyimpanan gagal dibaca, ekspor dibatalkan. Cek Function logs.' }, 502);

  const rows = [['Waktu', 'Nama', 'Angkatan', 'Kritik dan Saran', 'Ide Pengembangan'],
    ...items.map((r) => [wib(r.created_at), r.nama, r.angkatan, r.kritik_saran, r.ide_pengembangan || ''])];
  return new Response((format === 'xlsx' ? xlsx : docx)(rows), {
    headers: { 'content-type': MIME[format], 'content-disposition': `attachment; filename="aspirasi.${format}"`, 'cache-control': 'no-store' },
  });
}

export default safe(handler);

export const config = { path: '/api/admin', rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
