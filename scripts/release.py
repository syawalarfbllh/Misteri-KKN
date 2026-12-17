"""Package source and static web, then verify ZIP integrity and HTTP delivery."""
import argparse
import functools
import http.server
from pathlib import Path
import re
import tempfile
import threading
import urllib.parse
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[1]
BASE = 'Misteri-KKN-v0.9.1'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--out', type=Path, default=ROOT.parent)
out = parser.parse_args().out.resolve()
if ROOT == out or ROOT in out.parents:
    raise SystemExit('Pilih direktori keluaran di luar proyek.')
out.mkdir(parents=True, exist_ok=True)
web = out / (BASE + '-Web-Deploy.zip')
source = out / (BASE + '-Gema-Senja.zip')

def files():
    for directory in ('src','assets','vendor','docs','scripts','tests','windows'):
        for path in sorted((ROOT/directory).rglob('*')):
            if path.is_file() and not path.is_symlink() and not any(part in ('.DS_Store','__pycache__','node_modules','.env','Thumbs.db') for part in path.parts):
                yield path,path.relative_to(ROOT).as_posix()

def archive(file):
    return zipfile.ZipFile(file, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=6)

with archive(web) as z:
    z.write(ROOT/'play.html','index.html')
    z.write(ROOT/'ASSET-CREDITS.md','ASSET-CREDITS.md')
    z.writestr('.nojekyll', b'')
    z.writestr('DEPLOY-README.txt', 'Misteri KKN v0.9.1\nUntuk bermain tanpa server di laptop, buka file HTML dari paket Windows Offline terpisah.\nLetakkan index.html di akar situs bersama assets, src dan vendor.\nGunakan server HTTP dengan dukungan modul ES dan audio/mpeg. Untuk musik, ketuk menu atau tekan tombol. Jika perlu, pilih Pengaturan → Musik dan suara → Uji Musik. Periksa izin aset lama di ASSET-CREDITS.md sebelum rilis.\n')
    for path,key in files():
        if not key.startswith(('src/','assets/','vendor/')) or key.startswith('assets/background/latar level ') or key.endswith('.m4a'):
            continue
        z.write(path,key)

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

with tempfile.TemporaryDirectory() as temp, zipfile.ZipFile(web) as z:
    assert z.testzip() is None
    assert len([k for k in z.namelist() if k.endswith('.mp3')])==4
    z.extractall(temp)
    folder=Path(temp).resolve()
    assert (folder/'index.html').read_bytes()==(ROOT/'play.html').read_bytes()
    assert 'phaser-adapter.js' in (folder/'index.html').read_text(encoding='utf8')
    for rel in re.findall(r'(?:href|src)="([^"]+)"',(folder/'index.html').read_text(encoding='utf8')):
        assert (folder/rel).is_file(),rel
    refs=0
    for script in (folder/'src').rglob('*.js'):
        for name in re.findall(r"""(?:from\s+|new URL\()['"](\.[^'"]+)['"]""",script.read_text(encoding='utf8')):
            assert (script.parent/name).resolve().is_file(), name
            refs+=1
    handler=functools.partial(Handler,directory=temp)
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
    worker=threading.Thread(target=server.serve_forever,daemon=True)
    worker.start()
    http=urllib.request.build_opener(urllib.request.ProxyHandler({}))
    base=f'http://127.0.0.1:{server.server_port}/'
    try:
        for key in z.namelist():
            with http.open(base+urllib.parse.quote(key),timeout=10) as res:
                assert res.status==200 and res.read()==z.read(key),key
                if key.endswith('.mp3'):
                    assert res.headers.get_content_type()=='audio/mpeg',key
                if key.endswith('.js'):
                    assert 'javascript' in res.headers['Content-Type'],key
        assert http.open(base,timeout=10).read()==z.read('index.html')
    finally:
        server.shutdown()
        server.server_close()
    message=f'PASS ZIP web CRC. HTTP local 200 and byte comparison for {len(z.namelist())} files plus root.\nPASS {refs} local module/asset paths. JS MIME, four audio/mpeg tracks and Phaser import map verified.\n'
    (ROOT/'docs/DEPLOY-CHECK-v0.9.1.txt').write_text(message,encoding='utf8')
    print(message)

with archive(source) as z:
    for key in ('.gitattributes','.gitignore','ASSET-CREDITS.md','README.md','MAIN-DI-WINDOWS.txt','START-GAME.bat','index.html','package-lock.json','package.json','play.html','vite.config.js'):
        z.write(ROOT/key,BASE+'/'+key)
    for path,key in files():
        z.write(path,BASE+'/'+key)
with zipfile.ZipFile(source) as z:
    assert z.testzip() is None
    print(f'PASS source CRC for {len(z.namelist())} files.')
print(web,source,sep='\n')
