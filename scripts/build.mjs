// Node.js 22+. No package install or network required.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const modules={},visiting=new Set();
function add(p){
  if(Object.hasOwn(modules,p))return;
  if(visiting.has(p)||!/^(src|vendor)\/[\w./-]+\.js$/.test(p)||p.includes('..'))throw Error('Jalur atau siklus '+p);
  visiting.add(p);
  const src=read(p);
  for(const m of src.matchAll(/"kkn:([^"]+)"/g))add(m[1]);
  visiting.delete(p);
  modules[p]=src;
}
add('src/main.js');
const json=JSON.stringify({modules}).replaceAll('<','\\u003c');
const page=read('scripts/shell.html').replace('@@KKN_MODULES@@',()=>json);
writeFileSync(resolve(root,'index.html'),page);
if(process.argv.includes('--single')){
  const data=[0,1,2,3].map(i=>JSON.parse(read('media/data'+i+'.js').split(']=')[1].trim().slice(0,-1))).join('');
  if(Object.keys(JSON.parse(data)).length!==19)throw Error('Media tidak lengkap');
  const single=page.replace(/  <script>window\.__kknParts=\[\];<\/script>[\s\S]*?  <script id="launch">/,()=> '  <script>window.__kknParts=['+JSON.stringify(data)+']</script>\n  <script id="launch">');
  writeFileSync(resolve(root,'Main-Langsung.html'),single);
}
console.log('OK',Object.keys(modules).length,'modul');
