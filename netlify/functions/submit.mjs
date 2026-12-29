import { saveAspirasi } from '../lib/store.mjs';
import { FLAG2, ANGKATAN, same, readStage, json, cookie, safe } from '../lib/util.mjs';

async function handler(req, context) {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  if (readStage(req) < 2) return json({ error: 'Selesaikan unggah PNG terlebih dahulu.' }, 403);

  let b;
  try { b = await req.json(); } catch { return json({ error: 'Permintaan tidak valid.' }, 400); }

  const nama = String(b.nama || '').trim();
  const angkatan = String(b.angkatan || '');
  const kritik = String(b.kritik_saran || '').trim();
  const ide = String(b.ide_pengembangan || '').trim();
  const flag = String(b.flag || '').trim().slice(0, 200);

  if (nama.length < 3 || nama.length > 100) return json({ error: 'Nama 3 sampai 100 karakter.' }, 422);
  if (!ANGKATAN.includes(angkatan)) return json({ error: 'Angkatan tidak valid.' }, 422);
  if (kritik.length < 10 || kritik.length > 3000) return json({ error: 'Kritik dan saran 10 sampai 3000 karakter.' }, 422);
  if (ide.length > 3000) return json({ error: 'Ide pengembangan maksimal 3000 karakter.' }, 422);

  if (!same(flag, FLAG2())) return json({ error: 'ACCESS DENIED. Flag tidak valid.' }, 401);

  try {
    await saveAspirasi({
      nama,
      angkatan,
      kritik_saran: kritik,
      ide_pengembangan: ide,
      ip_address: context?.ip || null,
      user_agent: (req.headers.get('user-agent') || '').slice(0, 255),
    });
  } catch (err) {
    // Penyebab lengkap ada di Function logs Netlify; pengguna cukup melihat pesan ringkas.
    console.error('Gagal menyimpan aspirasi:', err && err.message);
    return json({ error: 'Flag benar, tetapi penyimpanan gagal. Hubungi admin (cek Function logs: submit).' }, 500);
  }

  // Kembali ke tahap 1: pengiriman berikutnya harus mengunggah PNG lagi
  return json({ ok: true }, 200, { 'set-cookie': cookie(1) });
}

export default safe(handler);

export const config = { path: '/api/submit', rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
