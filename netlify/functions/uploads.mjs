import { FLAG2 } from '../lib/util.mjs';

const files = () => ({
  'catatan.txt': 'Bukan ini. Teruslah mencari.\n',
  'backup_flag.txt': 'RKSUDINUS{n1c3_try_but_th1s_1s_f4k3}\n',
  'flag.txt': FLAG2() + '\n',
});

export default async (req) => {
  const path = new URL(req.url).pathname.replace(/^\/uploads\/?/, '');
  const list = files();

  if (path) {
    if (!Object.hasOwn(list, path)) return new Response('Not Found', { status: 404 });
    return new Response(list[path], { headers: { 'content-type': 'text/plain; charset=UTF-8' } });
  }

  const rows = Object.entries(list)
    .map(([n, c]) => `<tr><td><a href="/uploads/${n}">${n}</a></td><td>${Buffer.byteLength(c)}</td></tr>`)
    .join('');

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Index of /uploads</title>
<style>body{font-family:monospace;background:#fff;color:#000;margin:1.5em}a{color:#00e}td,th{padding:2px 18px 2px 0;text-align:left}</style></head>
<body><h1>Index of /uploads</h1><table><tr><th>Name</th><th>Size</th></tr><tr><td colspan="2"><hr></td></tr>${rows}<tr><td colspan="2"><hr></td></tr></table>
<address>Apache/2.4 (Unix) Server</address></body></html>`;

  return new Response(html, { headers: { 'content-type': 'text/html; charset=UTF-8' } });
};

export const config = { path: ['/uploads', '/uploads/*'] };
