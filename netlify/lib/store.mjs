import crypto from 'node:crypto';

// Penyimpanan aspirasi.
// 1) Netlify Database (Postgres) bila sudah diaktifkan (variabel NETLIFY_DB_URL tersedia).
// 2) Jika database belum aktif atau gagal, otomatis memakai Netlify Blobs (tanpa konfigurasi apa pun).
// Pengiriman hanya gagal bila KEDUANYA gagal.

const BLOB_STORE = 'aspirasi';

let tableReady = false;

async function openDb() {
  const { getDatabase, getConnectionString } = await import('@netlify/database');
  getConnectionString(); // melempar error jika database belum dikonfigurasi
  return getDatabase();
}

async function ensureTable(db) {
  if (tableReady) return;
  await db.sql.unsafe(`CREATE TABLE IF NOT EXISTS aspirasi (
    id BIGSERIAL PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    angkatan VARCHAR(4) NOT NULL,
    kritik_saran TEXT NOT NULL,
    ide_pengembangan TEXT NULL,
    ip_address VARCHAR(45) NULL,
    user_agent VARCHAR(255) NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`);
  tableReady = true;
}

async function saveToDb(r) {
  const db = await openDb();
  await ensureTable(db);
  await db.sql`INSERT INTO aspirasi (nama, angkatan, kritik_saran, ide_pengembangan, ip_address, user_agent)
               VALUES (${r.nama}, ${r.angkatan}, ${r.kritik_saran}, ${r.ide_pengembangan}, ${r.ip_address}, ${r.user_agent})`;
}

async function blobStore() {
  const { getStore } = await import('@netlify/blobs');
  return getStore({ name: BLOB_STORE, consistency: 'strong' });
}

async function saveToBlobs(r) {
  const store = await blobStore();
  const key = `${new Date().toISOString()}_${crypto.randomUUID()}`;
  await store.setJSON(key, { ...r, created_at: new Date().toISOString() });
}

export async function saveAspirasi(record) {
  const r = {
    nama: record.nama,
    angkatan: record.angkatan,
    kritik_saran: record.kritik_saran,
    ide_pengembangan: record.ide_pengembangan || null,
    ip_address: record.ip_address || null,
    user_agent: record.user_agent || null,
  };
  const problems = [];

  try {
    await saveToDb(r);
    return { via: 'database' };
  } catch (e) {
    problems.push('database: ' + (e && e.message));
    console.error('[store] Database tidak dapat dipakai, beralih ke Blobs:', e && e.message);
  }

  try {
    await saveToBlobs(r);
    return { via: 'blobs' };
  } catch (e) {
    problems.push('blobs: ' + (e && e.message));
    console.error('[store] Blobs gagal:', e && e.message);
  }

  const err = new Error(problems.join(' | '));
  err.problems = problems;
  throw err;
}

// Untuk endpoint admin: gabungkan data dari database dan blobs.
export async function listAspirasi() {
  const out = { database: [], blobs: [], errors: [] };

  try {
    const db = await openDb();
    await ensureTable(db);
    const res = await db.sql`SELECT id, nama, angkatan, kritik_saran, ide_pengembangan, ip_address, user_agent, created_at
                             FROM aspirasi ORDER BY id DESC LIMIT 10000`;
    out.database = Array.isArray(res) ? res : (res && res.rows) || [];
  } catch (e) {
    out.errors.push('database: ' + (e && e.message));
  }

  try {
    const store = await blobStore();
    const { blobs } = await store.list();
    const keys = blobs.map((b) => b.key).sort().reverse();
    for (let i = 0; i < keys.length; i += 50) {
      const batch = await Promise.all(keys.slice(i, i + 50).map((k) => store.get(k, { type: 'json' })));
      out.blobs.push(...batch.filter(Boolean));
    }
  } catch (e) {
    out.errors.push('blobs: ' + (e && e.message));
  }

  return out;
}
