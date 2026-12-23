import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeMap,pathTo,PanelGame,paths,cleanTrip,taxicab} from '../src/story/Lintasan.js';
import {readAlbum,stamps,addPhoto,addStamp} from '../src/story/Album.js';
import {fresh,craft,contribution,REQUESTS} from '../src/survival/Supplies.js';
import {SaveRepository} from '../src/systems/SaveRepository.js';
import {SafeStorage} from '../src/core/Storage.js';
import {cleanStory} from '../src/story/Signal.js';

const save=new SaveRepository(new SafeStorage(()=>null));
for(let n=1;n<=3;n++){
 const s=fresh({bag:{sirih:8,kain:8,garam:8,damar:8}});
 const id=REQUESTS[n].item,copy=structuredClone(s);
 assert(!contribution(s,n).ok);
 assert(!craft(s,id,false).ok);
 assert.deepEqual(s,copy);
 assert(craft(s,id,true).ok);
 assert.equal(s.bag[id],1);
 const raw=s.bag.sirih;
 assert(contribution(s,n).ok);assert.equal(s.bag[id],0);assert.equal(s.bag.sirih,raw);
 assert(!contribution(s,n).ok);
}
for(const file of ['PackScene','JelajahScene']){
 const src=readFileSync(new URL('../src/scenes/'+file+'.js',import.meta.url),'utf8');
 assert(!/\bcraft\b/.test(src));
}
assert(!/\bcraft\b/.test(readFileSync(new URL('../src/survival/FieldPack.js',import.meta.url),'utf8')));
console.log('Lulus. Tas, titipan kosong, titipan jadi, serah ulang dan pembatasan warung.');
let count=0,short=100000,longest=0,puzzles=0;
for(const seed of [1,2,4,111,19981,776082,10002,449271,2049894,2147483646]){
 for(let i=0;i<paths.length;i++){
   const m=makeMap(seed,i);
   assert.equal(new Set([...m.stops,m.photo]).size,7);
   assert.equal(m.stops.length,6);
   const t=cleanTrip({seed,id:i>>1,area:i%2,used:true,point:3,dark:!!(i%2),photos:[i],perks:[2,0]});
   const level=1+(i>>2),story=cleanStory({trip:t},level);
   save.write(1,{level,story,relays:1+((i>>1)%2)});
   const loaded=save.load(1).story.trip;
   assert.deepEqual(t,loaded);assert.deepEqual(makeMap(loaded.seed,loaded.id*2+loaded.area),m);
   assert.equal(m.stops.length,6);
   short=Math.min(short,m.road.length);longest=Math.max(longest,m.road.length);
   for(let n=0,prev=m.stops[0];n<m.road.length;n++){
     assert(m.floor[m.road[n]]);assert.equal(taxicab(prev,m.road[n]),1);prev=m.road[n]
   }
   assert(pathTo(m.floor,m.stops[0],m.photo).length);
   assert(pathTo(m.floor,m.photo,m.stops.at(-1)).length);
   assert(!m.encounters.some(e=>[...m.stops,m.photo].includes(e.p)));
   addPhoto(i);addPhoto(i);addStamp(i>>1);count++;
 }
}
for(let seed=1;seed<=70;seed++)for(let i=0;i<12;i++)for(const idx of [2,4]){
 const g=new PanelGame(i>>1,i,idx,seed*17289);
 assert(!g.solved);
 for(let k=0;k<35&&!g.solved;k++){
  const n=g.suggest();
  assert(n>=0&&n<g.buttons.length);g.press(n)
 }
 assert(g.solved);puzzles++;
}
assert.equal(readAlbum().length,12);assert.equal(stamps().length,6);
console.log('Lulus.',count,'peta dengan',short,'hingga',longest,'langkah, 12 foto, 6 stempel, simpan dan muat ulang, serta',puzzles,'teka-teki.');
