// Tiny static server used only for the duration of a test run.
const http = require('http'), fs = require('fs'), path = require('path');
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json',
  '.webmanifest':'application/manifest+json', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp',
  '.woff2':'font/woff2', '.svg':'image/svg+xml', '.mp3':'audio/mpeg' };
module.exports = function serve(root, port){
  return new Promise(res => {
    const srv = http.createServer((req, resp) => {
      let p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(root, p);
      if (!f.startsWith(root)) { resp.writeHead(403); return resp.end(); }
      fs.readFile(f, (err, buf) => {
        if (err) { resp.writeHead(404); return resp.end('not found'); }
        resp.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
        resp.end(buf);
      });
    });
    srv.listen(port, '127.0.0.1', () => res(srv));
  });
};
