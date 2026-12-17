import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LEVEL_CONFIGS} from '../src/config/levels.js';
import {framing,terrain,bridgeRect,zoneIndex,gaps,groundAt,VIEW} from '../src/world/Geometry.js';
import {AreaManager,AREA_IDS,readLocation,writeLocation} from '../src/world/AreaManager.js';
import {ROOMS,roomConfig,doorPoint,readSymbol} from '../src/world/Secrets.js';
import {traversalLayout} from '../src/gameplay/TraversalLayout.js';
import {GameSession} from '../src/core/GameSession.js';
import {WorldState,fitSnapshot} from '../src/core/WorldState.js';
import {WORLD_BOUNDS} from '../src/core/GameRules.js';
import {SafeStorage} from '../src/core/Storage.js';
import {SaveRepository,slotKey} from '../src/systems/SaveRepository.js';

const repo=()=>new SaveRepository(new SafeStorage(()=>{throw new Error('isolated storage')}));
test('18 distinct areas, 41 chasms, no duplicated identifiers',()=>{
 assert.equal(new Set(Object.values(AREA_IDS).flat()).size,18);
 assert.equal(Object.values(LEVEL_CONFIGS).flatMap(l=>terrain(l).pits).length,41);
});
for(const id of [1,2,3]){
 const level=LEVEL_CONFIGS[id],data=level.exploration,geometry=terrain(level);
 test('L'+id+' — every gap begins and ends exactly where the floor stops and resumes',()=>{
   assert.equal(level.grounds[0].start,0);
   assert.equal(level.grounds.at(-1).end,WORLD_BOUNDS.width);
   assert.deepEqual(geometry.pits,level.chasms);
   for(const pit of geometry.pits){
     assert.equal(groundAt(level,pit.left-1).y,pit.leftY);
     assert.equal(groundAt(level,pit.right).y,pit.rightY);
     for(let x=pit.left;x<pit.right;x++)assert.equal(groundAt(level,x),undefined);
   }
   const br=bridgeRect(level),p=geometry.pits[data.crossing];
   assert.deepEqual([br.left,br.left+br.w,br.top],[p.left,p.right,p.leftY]);
   assert.equal(br.top,p.rightY);
 });
 test('L'+id+' — every clue, ladder, lever, door and spawn uses a valid surface',()=>{
   const supported=(x,y)=>geometry.ledges.some(b=>x>=b.left&&x<b.left+b.w&&b.top===y);
   assert.equal(data.pages.length,3);
   for(const {x,y} of data.pages) assert.ok(supported(x,y+30));
   assert.ok(supported(data.switch.x,data.switch.y));
   for(const l of traversalLayout(level).ladder){
     assert.equal(l.bottom,groundAt(level,l.x).y);assert.ok(supported(l.landingX,l.top));
   }
   assert.equal(groundAt(level,level.goalX).y,level.goalY);
   assert.ok(groundAt(level,level.spawnPoint.x));
   for(const p of [doorPoint(level,id),...level.checkpoints,...data.hiding])assert.equal(groundAt(level,p.x).y,p.y);
   const low=geometry.ledges[data.crawl];
   assert.equal(groundAt(level,low.left).y-(low.top+low.h),40);
 });
 test('L'+id+' — six flags, notes and seals and map zones agree at their boundaries',()=>{
   const transitions=[],w=new WorldState({level:id}),a=new AreaManager(level,w);
   w.bus.on('area:enter',e=>transitions.push(e.to));
   for(const [i,z] of data.zones.entries()){
     assert.equal(z.id,AREA_IDS[id][i]);assert.equal(zoneIndex(level,z.start),i);
     if(i)assert.equal(zoneIndex(level,z.start-1),i-1);
     assert.equal(zoneIndex(level,level.checkpoints[i].x),i);
     assert.equal(zoneIndex(level,(i<3?data.pages[i]:data.relays[i-3]).x),i);
     assert.ok(!a.enter(i,false));assert.ok(a.enter(i,true));assert.ok(!a.enter(i,true));
   }
   assert.deepEqual(transitions,AREA_IDS[id]);assert.deepEqual(w.snapshot().zones,[0,1,2,3,4,5]);
 });
 test('L'+id+' — correct sequence, wrong symbol, solved state and room bounds',()=>{
   const room=ROOMS[id],order=room.sequence;
   assert.deepEqual([...order].sort(),[0,1,2]);assert.equal(readSymbol(order,1,order[2]),0);
   assert.equal(readSymbol(order,1,order[0]),1);assert.equal(order.reduce((i,s)=>readSymbol(order,i,s),0),3);
   assert.equal(readSymbol(order,3,1),3);
   const layout=roomConfig(level,id);
   assert.equal(layout.grounds[0].end,VIEW.width);
   assert.ok(terrain(layout).ledges.every(b=>b.left>0&&b.left+b.w<VIEW.width));
   assert.equal(traversalLayout(layout).ladder.length,2);
 });
 test('L'+id+' — native panorama covers both camera limits, with uniform scale',()=>{
   const name=['','desa','hutan','candi'][id];
   const bytes=readFileSync(new URL('../assets/world/'+name+'.png',import.meta.url));
   const w=bytes.readUInt32BE(16),h=bytes.readUInt32BE(20);
   assert.equal(w/h,3);assert.equal(VIEW.width/VIEW.height,16/9);
   const f=framing(w,h,WORLD_BOUNDS.width);
   assert.ok(Math.abs(h*f.scale-VIEW.height)<.001);
   assert.ok(Math.abs(w*f.scale-f.factor*(WORLD_BOUNDS.width-VIEW.width)-VIEW.width)<.001);
 });
}
test('editor geometry derives gaps from sorted union and excludes campaign-only content',()=>{
 const land=[{start:95,end:155,y:33},{start:0,end:60,y:30},{start:45,end:75,y:31}];
 assert.deepEqual(gaps(land,'custom'),[{left:75,right:95,leftY:31,rightY:33,type:'custom'}]);
 assert.equal(bridgeRect({grounds:land}),null);
 const save=fitSnapshot({pages:[0],zones:[1],bridgeOpen:true,secret:true},{grounds:land});
 assert.deepEqual([save.pages,save.zones,save.bridgeOpen,save.secret],[[],[],false,false]);
});
test('v2 save imported once, left intact after v7 clear and never resurrected',()=>{
 const r=repo(),key='kkn_save_slot_v2_2';
 r.store.writeJSON(key,{schema:2,level:2,completed:[1],checkpoint:1,score:200,coins:[1],savedAt:42});
 const before=r.store.getItem(key),s=r.load(2);
 assert.equal(s.schema,7);assert.equal(s.score,200);assert.equal(s.checkpoint,1);assert.deepEqual(s.pages,[]);
 assert.equal(r.store.readJSON(slotKey(2)).location.spawn,'rumah-tua');
 r.clear(2);assert.equal(r.load(2),null);assert.equal(r.store.getItem(key),before);
});
test('stable spawn and area identifiers override stale indices and reject other levels',()=>{
 const s={level:1,zones:[0,2],checkpoints:[0,2],checkpoint:2};
 const location=writeLocation(s);assert.equal(location.spawn,'sawah-sungai');
 const corrected=readLocation({...s,location,checkpoint:0});
 assert.equal(corrected.checkpoint,2);
 assert.equal(readLocation({...s,location,level:2}).checkpoint,null);
});
test('campaign resume and next chapter retain notes once and reset local mechanisms',()=>{
 const r=repo(),game=new GameSession({level:1},LEVEL_CONFIGS[1],3,r);
 const w=game.world;assert.ok(w.collect('pages',2));assert.ok(!w.collect('pages',2));
 assert.ok(w.openBridge());assert.ok(!w.openBridge());w.reachCheckpoint(1);
 game.save();const saved=r.load(1);
 assert.ok(saved.bridgeOpen);assert.deepEqual(saved.pages,[2]);assert.equal(saved.checkpoint,1);
 game.complete(3);
 const next=new GameSession({level:2,resume:r.load(1)},LEVEL_CONFIGS[2],3,r);
 assert.deepEqual(next.world.state.archive,{1:[2]});
 assert.deepEqual(next.world.state.pages,[]);assert.ok(!next.world.state.bridgeOpen);
 next.world.collect('pages',1);next.world.reset(3);
 assert.deepEqual(next.world.state.archive,{1:[2]});assert.deepEqual(next.world.state.pages,[]);
});
test('sanitization rejects invalid clue IDs and future journal pages',()=>{
 const s=fitSnapshot({level:2,pages:[0,0,-1,1.2,2,3],zones:[6,2],archive:{1:[1,1,-1],2:[2],3:[0]}},LEVEL_CONFIGS[2]);
 assert.deepEqual(s.pages,[0,2]);assert.deepEqual(s.zones,[2]);assert.deepEqual(s.archive,{1:[1]});
});
