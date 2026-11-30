// Minimal static server for Railway (or any Node host). No dependencies.
// Any path that is not a real file returns public/404.html with a true HTTP 404.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, 'public');
const PORT = process.env.PORT || 3000;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.xml': 'application/xml', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2', '.woff': 'font/woff'
};

function send(res, status, file, headOnly) {
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(500); return res.end('Server error'); }
    res.writeHead(status, {
      'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream',
      'Content-Length': buf.length,
      'Cache-Control': status === 200 ? 'public, max-age=300' : 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(headOnly ? undefined : buf);
  });
}

http.createServer((req, res) => {
  const head = req.method === 'HEAD';
  if (req.method !== 'GET' && !head) { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }
  const miss = () => send(res, 404, path.join(ROOT, '404.html'), head);

  let p;
  try { p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch (e) { return miss(); }
  if (p.includes('\0')) return miss();
  p = p.replace(/^\/+/, '/');

  let file = path.join(ROOT, path.normalize(p));
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) return miss();

  fs.stat(file, (err, st) => {
    if (!err && st.isDirectory()) {
      if (!p.endsWith('/')) { res.writeHead(301, { Location: p + '/' }); return res.end(); }
      file = path.join(file, 'index.html');
      return fs.stat(file, (e2, s2) => (e2 || !s2.isFile() ? miss() : send(res, 200, file, head)));
    }
    if (err || !st.isFile() || path.basename(file) === '404.html') return miss();
    send(res, 200, file, head);
  });
}).listen(PORT, () => console.log('404 Manor listening on ' + PORT));
