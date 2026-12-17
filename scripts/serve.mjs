// Dependency-free local preview; only project runtime files may be served.
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const host = '127.0.0.1';
const port = Number(process.env.PORT || 3000);
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.mp3':'audio/mpeg', '.m4a':'audio/mp4', '.webp':'image/webp', '.json':'application/json' };
const server = createServer(async (req,res) => {
  try {
    if (!['GET','HEAD'].includes(req.method)) { res.writeHead(405); res.end(); return; }
    let path = decodeURIComponent(new URL(req.url, `http://${host}`).pathname);
    if (path === '/') path = '/play.html';
    const target = resolve(root, '.' + path);
    if (!target.startsWith(resolve(root) + sep) || !(path === '/play.html' || /^\/(src|assets|vendor)\//.test(path))) { res.writeHead(403); res.end(); return; }
    const allowedRoot = path === '/play.html' ? resolve(root) : resolve(root, path.split('/')[1]);
    if (!target.startsWith(allowedRoot + sep)) { res.writeHead(403); res.end(); return; }
    const file = await stat(target);
    if (!file.isFile()) throw Error('Not a file');
    res.writeHead(200, { 'Content-Type': types[extname(target).toLowerCase()] || 'application/octet-stream', 'Content-Length':file.size, 'Cache-Control':'no-cache', 'X-Content-Type-Options':'nosniff' });
    if (req.method === 'HEAD') res.end(); else createReadStream(target).pipe(res);
  } catch { res.writeHead(404); res.end('Not found'); }
});
server.on('error', error => { console.error(`Server gagal: ${error.message}. Coba port lain melalui variabel PORT.`); process.exitCode=1; });
server.listen(port,host,()=> console.log(`Misteri KKN v0.1: http://${host}:${port}/`));
