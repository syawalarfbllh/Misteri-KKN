"""Create a local HTML entry and four media chunks for GitHub's ZIP download."""
from pathlib import Path
import json,sys
root=Path(__file__).resolve().parents[1]
out=root/'windows'
(out/'media').mkdir(parents=True,exist_ok=True)
doc=Path(sys.argv[1]).read_text(encoding='utf-8')
key='id="kkn">'
a,b=doc.split(key,1)
payload,end=b.split('</script>',1)
raw=json.loads(payload)
media=json.dumps(raw.pop('assets'),ensure_ascii=False,separators=(',',':'))
assert 'src/main.js' in raw['modules'] and len(media)<=13200000
tags=['  <script>window.__kknParts=[];</script>']
for i in range(4):
    script='window.__kknParts['+str(i)+']='+json.dumps(media[i*3300000:(i+1)*3300000],ensure_ascii=False)+';\n'
    (out/'media'/f'data{i}.js').write_text(script,encoding='utf-8',newline='\n')
    tags.append(f'  <script src="media/data{i}.js"></script>')
end=end.replace('  <script id="launch">','\n'.join(tags)+'\n  <script id="launch">').replace(
    'const {assets,modules}=JSON.parse(data.textContent);',
    'const {modules}=JSON.parse(data.textContent);\n    const assets=JSON.parse(window.__kknParts.join(""));\n    delete window.__kknParts;')
end=end.replace('Unduh file HTML lengkap dan buka dari folder Unduhan dengan Microsoft Edge atau Chrome. Jika masih gagal, gunakan paket web.', 'Ekstrak semua isi ZIP. Pastikan folder media ada di samping index.html. Buka dengan Edge atau Chrome.')
page=a+key+json.dumps(raw,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')+'</script>'+end
assert 'window.__kknParts.join' in page
(out/'index.html').write_text(page,encoding='utf-8',newline='\n')
print('OK',out)
