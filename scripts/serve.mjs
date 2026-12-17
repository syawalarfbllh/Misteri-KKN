// Dependency-free local preview; only project runtime files may be served.
import { networkInterfaces } from 'node:os';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const lan = process.argv.includes('--lan');
const host = lan ? '0.0.0.0' : '127.0.0.1';
const privateIPv4 = ip => /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.|127\.)/.test(ip);
const port = Number(process.env.PORT || 3000);
const types = { '.css':'text/css; charset=utf-8', '.svg':'image/svg+xml', '.webmanifest':'application/manifest+json', '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.mp3':'audio/mpeg', '.m4a':'audio/mp4', '.webp':'image/webp', '.json':'application/json' };
const server = createServer(async (req,res) => {
  try {
    if (lan && !privateIPv4(req.socket.remoteAddress)) { res.writeHead(403); res.end(); return; }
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
server.listen(port,host,()=>{
  const localPort=server.address().port;
  console.log('Komputer ini • http://127.0.0.1:'+localPort+'/');
  if(lan){
    console.log('Mode Wi-Fi lokal. Gunakan jaringan tepercaya. Tekan Ctrl+C sesudah demo.');
    let interfaces;
    try { interfaces=networkInterfaces(); }
    catch {
      console.log('Alamat tidak terbaca otomatis. Buka http://<IPv4 Wi-Fi komputer>:'+localPort+'/ dari HP.');
      return;
    }
    const ips=Object.values(interfaces).flat().filter(n=>n.family==='IPv4'&&!n.internal&&privateIPv4(n.address));
    for(const ip of ips)console.log('Dari HP • http://'+ip.address+':'+localPort+'/');
    if(!ips.length)console.log('Belum ada alamat IPv4 lokal. Sambungkan Wi-Fi lalu jalankan kembali.');
  }
});
