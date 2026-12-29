import { readStage, json, safe } from '../lib/util.mjs';

async function dbReady() {
  try {
    const { getConnectionString } = await import('@netlify/database');
    return Boolean(getConnectionString());
  } catch {
    return false;
  }
}

export default safe(async (req) =>
  json({
    stage: readStage(req),
    ready: Boolean(process.env.SESSION_SECRET),
    db: await dbReady(), // false tidak masalah: penyimpanan otomatis beralih ke Netlify Blobs
  })
);

export const config = { path: '/api/session' };
