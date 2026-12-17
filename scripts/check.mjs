import { readdir, readFile, access } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../',import.meta.url));
async function walk(path) {
  const entries=await readdir(path,{withFileTypes:true});
  return (await Promise.all(entries.map(e=>e.isDirectory()?walk(resolve(path,e.name)):[resolve(path,e.name)]))).flat();
}
let count=0, imports=0;
for(const file of (await walk(resolve(root,'src'))).filter(f=>f.endsWith('.js'))) {
  const result=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
  if(result.status!==0) throw Error(result.stderr || `Syntax failed: ${file}`);
  count++;
  const s=await readFile(file,'utf8');
  for(const m of s.matchAll(/(?:from\s+|new URL\()['"](\.[^'"]+)['"]/g)) { await access(resolve(dirname(file),m[1])); imports++; }
}
console.log(`PASS: ${count} JavaScript files; ${imports} local module/asset references.`);
