"""Compare GitHub's split HTML payload with the single-file build byte for byte."""
from pathlib import Path
import sys, json, base64
root=Path(__file__).resolve().parents[2]
def modules(page):
    return json.loads(page.split('id="kkn">',1)[1].split('</script>',1)[0])
single=modules(Path(sys.argv[1]).read_text(encoding='utf-8'))
folder=root/'windows'
page=(folder/'index.html').read_text(encoding='utf-8')
split=modules(page)
pieces=[]
for i in range(4):
    name=f'media/data{i}.js'
    assert f'src="{name}"' in page
    part=(folder/name).read_text(encoding='utf-8').strip()
    prefix=f'window.__kknParts[{i}]='
    assert part.startswith(prefix) and part.endswith(';')
    pieces.append(json.loads(part[len(prefix):-1]))
split['assets']=json.loads(''.join(pieces))
assert single==split
assert all(base64.b64decode(data,validate=True) for _,data in split['assets'].values())
assert 'window.__kknParts.join' in page and 'windows/index.html' in (root/'index.html').read_text(encoding='utf8')
print('PASS split package equals standalone HTML payload',len(split['modules']),'modules',len(split['assets']),'media')
