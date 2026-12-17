"""Assemble one offline HTML file using the existing local ES modules and media.
Needs FFmpeg with libwebp and libmp3lame. Does not modify the source assets."""
from pathlib import Path
import argparse,base64,json,re,subprocess as sp,zipfile,mimetypes
ROOT=Path(__file__).resolve().parents[1]
BASE='Misteri-KKN-v0.9.1'
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--out',type=Path,default=ROOT.parent)
out=parser.parse_args().out.resolve()
if out==ROOT or ROOT in out.parents:raise SystemExit('Pilih folder di luar proyek.')
out.mkdir(parents=True,exist_ok=True)
modules={}
assets={}
active=set()
def key(p):
    return p.resolve().relative_to(ROOT).as_posix()
def media(p):
    name=key(p)
    if name not in assets:
        mime=mimetypes.guess_type(name)[0]
        opts={'image/png':['-frames:v','1','-c:v','libwebp','-quality','90','-f','webp'],
              'audio/mpeg':['-vn','-ac','2','-ar','32000','-codec:a','libmp3lame','-b:a','64k','-f','mp3']}
        if mime in opts:
            data=sp.check_output(['ffmpeg','-v','error','-nostdin','-i',str(p),'-map_metadata','-1',*opts[mime],'pipe:1'])
            if mime=='image/png':mime='image/webp'
        else:
            assert mime=='image/jpeg'
            data=p.read_bytes()
        assets[name]=[mime,base64.b64encode(data).decode()]
    return 'globalThis.__kknMedia['+json.dumps(name)+']'
def bundle(p):
    name=key(p)
    if name in modules:return
    assert name not in active,name
    active.add(name)
    source=p.read_text(encoding='utf8')
    def link(m):
        spec=m[2]
        dep=ROOT/'vendor/phaser-adapter.js' if spec=='phaser' else p.parent/spec
        bundle(dep.resolve())
        return m[1]+'"kkn:'+key(dep)+'"'
    if name!='vendor/phaser.esm.min.js':
        source=re.sub(r"""(\bfrom\s+)['"](phaser|\.[^'"]+)['"]""",link,source)
        source=re.sub(r"""new URL\(['"]([^'"]+)['"],\s*import.meta.url\).href""",lambda m:media(p.parent/m[1]),source)
        assert 'import.meta' not in source and not re.search(r"""\bimport\s*['"(]""",source),name
    modules[name]=source
    active.remove(name)
bundle(ROOT/'src/main.js')
assert sum(k.endswith('.mp3') for k in assets)==4
payload=json.dumps(dict(assets=assets,modules=modules),ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
page=(ROOT/'play.html').read_text(encoding='utf8')
style=(ROOT/'src/ui/mobile.css').read_text(encoding='utf8')
icon=base64.b64encode((ROOT/'src/kkn.svg').read_bytes()).decode()
page=re.sub(r'  <link .*?\n','',page)
page=page.replace('</head>','<style>'+style+'</style>\n<link rel="icon" href="data:image/svg+xml;base64,'+icon+'">\n</head>')
page=page[:page.index('  <script type="importmap">')]+'''
  <div id="wait" role="status" style="position:fixed;inset:0;z-index:100;display:grid;place-content:center;text-align:center;background:#0c161f;font:20px Georgia,serif;padding:3rem">Misteri KKN<br><br>Menyiapkan permainan lokal…</div>
  <script type="application/json" id="kkn">'''+payload+'''</script>
  <script id="launch">
  async function startLocal(loadModule) {
    const data=document.getElementById('kkn');
    const {assets,modules}=JSON.parse(data.textContent);
    data.remove();
    const paths=Object.create(null);
    globalThis.__kknMedia=Object.create(null);
    for(const [path,[type,content]] of Object.entries(assets)){
      const s=atob(content), b=new Uint8Array(s.length);
      for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);
      globalThis.__kknMedia[path]=URL.createObjectURL(new Blob([b],{type}));
    }
    for(const [path,src] of Object.entries(modules)){
      const code=src.replace(/"kkn:([^"]+)"/g,(_,key)=>{
        if(!paths[key])throw Error('Modul tidak tersedia '+key);
        return JSON.stringify(paths[key]);
      });
      paths[path]=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
    }
    await loadModule(paths['src/main.js']);
    document.getElementById('wait').remove();
  }
  startLocal(url=>import(url)).catch(e=>{
    document.getElementById('wait').textContent='Unduh file HTML lengkap dan buka dari folder Unduhan dengan Microsoft Edge atau Chrome. Jika masih gagal, gunakan paket web. '+e.message;
    console.error(e);
  });
  </script>
</body>
</html>
'''
assert not re.search(r'(?:href|src)="(?!data:)[^"]+"',page.split('<script type="application/json"')[0])
license=(ROOT/'vendor/PHASER-LICENSE.txt').read_text(encoding='utf8')
page=page.replace('</body>','<!-- '+license.replace('--','—')+' -->\n</body>')
file=out/(BASE+'-Main-Langsung.html')
file.write_text(page,encoding='utf8')
print('Standalone',len(modules),'modules,',len(assets),'assets,',file.stat().st_size,'bytes')
archive=out/(BASE+'-Windows-Offline.zip')
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    z.write(file,file.name)
    z.write(ROOT/'MAIN-DI-WINDOWS.txt','MAIN-DI-WINDOWS.txt')
    z.write(ROOT/'ASSET-CREDITS.md','ASSET-CREDITS.md')
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None and z.read(file.name)==file.read_bytes()
    print('PASS Windows ZIP CRC and identical HTML,',archive.stat().st_size,'bytes')
