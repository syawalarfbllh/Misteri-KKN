"""Start the two local preview modes briefly and verify their public game files."""
import subprocess, os, urllib.request, urllib.error, re
from pathlib import Path

root=Path(__file__).resolve().parents[2]
client=urllib.request.build_opener(urllib.request.ProxyHandler({}))
for mode in ([],['--lan']):
    proc=subprocess.Popen(['node','scripts/serve.mjs',*mode],cwd=root,env=dict(os.environ,PORT='0'),stdout=subprocess.PIPE,text=True,encoding='utf8')
    try:
        url=re.search(r'http://127.0.0.1:[0-9]+/',proc.stdout.readline()).group()
        for path,mime in [('', 'text/html'),('src/ui/mobile.css','text/css'),('src/kkn.svg','image/svg+xml'),
                          ('src/game.webmanifest','application/manifest+json'),('src/main.js','text/javascript'),
                          ('src/ui/TouchControls.js','text/javascript'),('vendor/phaser-adapter.js','text/javascript'),
                          ('assets/world/desa.png','image/png')]:
            with client.open(url+path,timeout=5) as res:
                assert res.status==200 and res.headers.get_content_type()==mime
                assert res.read()==(root/(path or 'play.html')).read_bytes()
        try:
            client.open(url+'package.json',timeout=5)
            raise AssertionError('source metadata exposed')
        except urllib.error.HTTPError as e:
            assert e.code==403
        print('PASS',mode or ['local'],'on loopback, 8 runtime responses and blocked project metadata')
    finally:
        proc.terminate()
        proc.wait(timeout=5)
