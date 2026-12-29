import { FLAG1 } from '../lib/util.mjs';

export default async () => {
  const token = Buffer.from(FLAG1()).toString('base64');
  const body = `User-agent: *
Disallow: /uploads/
Disallow: /watcher/
Disallow: /rks-internal/

# Mesin pencari patuh pada berkas ini. Manusia yang penasaran tidak.
# Seseorang meninggalkan token di sini. Kodekan dengan base64.
# token: ${token}
`;
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=UTF-8' } });
};

export const config = { path: '/robots.txt' };
