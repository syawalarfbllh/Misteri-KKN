// Jalankan dengan Node dari direktori proyek. Pengujian menggunakan data sementara.
import assert from 'node:assert/strict';
import {cleanStory,objective,choose,rewind,runClock,DURATION,codeIndex,CODES} from '../src/story/Signal.js';
import {discovered as discover, connect, finale, LINKS} from '../src/story/CaseFile.js';
import {SafeStorage} from '../src/core/Storage.js';
import {SaveRepository} from '../src/systems/SaveRepository.js';
import {fresh,craft,GOODS} from '../src/survival/Supplies.js';
import Skins,{checkout,products,methods} from '../src/utils/SkinManager.js';

const save=new SaveRepository(new SafeStorage(()=>null));
for(const kit of ['light','echo']){
 let level=1,m=cleanStory({},1);
 const act=(site,action,result,next)=>{
  assert.equal(choose(m,level,site,action),result);
  save.write(1,{level,story:m});m=save.load(1).story;
  assert.equal(objective(m,level),next)
 };
 act('dimas',kit,'start','warung');
 assert.equal(runClock(m,1,DURATION),false);
 act('tower','remember','invalid','warung');
 act('warung','visit','visit','tower');
 assert.equal(runClock(m,1,DURATION),true);
 rewind(m);assert.equal(m.remaining,DURATION);
 assert.equal(objective(m,level),'tower');
 act('tower','remember','remember','rewind');
 act('journal','rewind','rewind','rewind');
 rewind(m);
 act('dimas',CODES[2],'wrong','dimas');
 act('dimas',CODES[codeIndex(m)],'warned','wiryo');
 act('wiryo','understood','understood','goal');
 for(const choice of ['proof','guide']){
  const one=structuredClone(m);
  level=2;m=cleanStory(one,2);
  act('cabin',choice,'invalid','laras');
  act('laras','understood','understood','cabin');
  act('cabin',choice,'choice','goal');
  level=3;m=cleanStory(m,3);
  act('sari','understood','understood','gate');
  act('gate','knock','wrong','gate');
  act('gate',choice==='proof'?'tape':'lamp','rescue','verdict');
  act('verdict','names','needClues','verdict');
  assert(discover(m).every(Boolean));
  const finish=(end,naya,job,expected)=>{
   const before=structuredClone(m);
   m.file.naya=naya;m.file.jobs[0]=job;
   act('verdict',end,'decided','goal');
   assert.equal(finale(m,[]),expected);m=before;
  };
  finish('off','quiet','new','home');finish('off','quiet','away','empty');
  finish('bait','quiet','new','alone');finish('bait','truth','new','rope');
  LINKS.forEach(({pair},n)=>assert.equal(connect(m,...pair),n));
  finish('names','quiet','new','together');
  m=one;
 }
}
for(const id of GOODS){
 const b=fresh({bag:{kain:5,damar:5,sirih:5,garam:5}});
 assert(!craft(b,id).ok);assert(craft(b,id,true).ok);
 const full=fresh({bag:{[id]:3}}),copy=structuredClone(full);
 assert(!craft(full,id,true).ok);assert.deepEqual(full,copy);
}
const legacy=cleanStory({kit:'light',loops:1,heard:true,warned:true},1);
assert.equal(objective(legacy,1),'goal');
Skins.addCoins(75000);
for(const id of ['shadow','blood'])assert.equal(Skins.buy(id),'premium');
assert.equal(Skins.coins,75000);
assert.equal(checkout.purchase('shadow','invalid'),null);
for(const p of products){
 assert(checkout.purchase(p.id,methods[0]));
 assert.equal(checkout.purchase(p.id,methods[0]),null);
}
assert.equal(checkout.balance,7000);
checkout.reset();assert.equal(checkout.balance,50000);assert.equal(Skins.coins,75000);
assert.equal(Skins.isOwned('blood'),false);
console.log('Lulus. Tiga bab, dua sandi, dua tanda, lima akhir cerita, simpanan, enam resep dan pembayaran simulasi.');

import {LEVEL_CONFIGS} from '../src/config/levels.js';
import {assertValidLevel} from '../src/data/LevelValidator.js';
import {PLACES} from '../src/story/Signal.js';
import {trail} from '../src/survival/Trails.js';
import {groundAt} from '../src/world/Geometry.js';
for(const level of [1,2,3]){
 const cfg=assertValidLevel(LEVEL_CONFIGS[level]);
 const nodes=trail(level,cfg);
 assert.equal(cfg.chasms.length,[0,14,18,20][level]);
 assert.equal(cfg.checkpoints.length,6);
 assert.equal(cfg.exploration.relays.length,3);
 const stops=Object.entries(PLACES).filter(([k,v])=>k==='warung'||v.level===level).map(([,v])=>v);
 for(const {x} of [...stops,...cfg.checkpoints,...cfg.exploration.relays]){
  const land=groundAt(cfg,x);
  assert(land&&x-land.start>36&&land.end-x>36,'Ruang interaksi terlalu dekat dengan ujung jalur di '+x);
  assert(!nodes.fog.some(f=>x>=f.left&&x<=f.right));
 }
 for(const [i,relay] of cfg.exploration.relays.entries()){
  assert(cfg.checkpoints[3+i].x<relay.x);
  assert(relay.x<cfg.goalX);
 }
}
console.log('Lulus. Ketiga peta, jarak ke tepi jurang, area NPC, kabut dan bendera aman.');
