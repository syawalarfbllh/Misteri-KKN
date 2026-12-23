// Node 20+. Geometry and progression checks, independent of graphics or audio.
import assert from 'node:assert/strict';
import {LEVEL_CONFIGS} from '../src/config/levels.js';
import {groundAt,bridgeRect,terrain} from '../src/world/Geometry.js';
import {doorPoint} from '../src/world/Secrets.js';
import {traversalLayout} from '../src/gameplay/TraversalLayout.js';
import {MOVEMENT as M} from '../src/gameplay/MovementController.js';
import {WorldState,fitSnapshot} from '../src/core/WorldState.js';
import {SafeStorage} from '../src/core/Storage.js';
import {SaveRepository} from '../src/systems/SaveRepository.js';
import {planFor,directions} from '../src/ui/Guide.js';
import {trail} from '../src/survival/Trails.js';
import {JOBS} from '../src/story/CaseFile.js';
const store=new SaveRepository(new SafeStorage(()=>null));
let n=0;
for(const level of [1,2,3]){
 const cfg=LEVEL_CONFIGS[level],geo=terrain(cfg),e=cfg.exploration;
 const {left,w,top}=bridgeRect(cfg);
 const sw=e.switch;
 assert.equal(cfg.grounds.at(-1).end,12960);
 assert.equal(groundAt(cfg,sw.x).y,sw.y);
 assert.equal(sw.y,top);
 assert.ok(sw.x<left&&left-sw.x<96);
 assert.ok(!geo.ledges.some(r=>r.left+r.w>sw.x-45&&r.left<left+w));
 assert.ok(!cfg.checkpoints.some(cp=>cp.x>left&&cp.x<left+w));
 assert.ok(w>M.sprint*((2*M.jump/950)+M.coyote/1000)+M.dodgeSpeed*M.dodgeDuration/1000+24);
 const data=trail(level,cfg);
 for(const p of [...data.nodes,...data.baskets,...data.fog.map(f=>({x:f.right})),JOBS[level-1],doorPoint(cfg,level),...traversalLayout(cfg).ladder]){
   assert.ok(groundAt(cfg,p.x),'Objek di jurang '+p.x);
 }
 for(const [index,g] of geo.pits.entries()){
   if(index===e.crossing)continue;
   n++;
   assert.ok(g.right-g.left>=100);
   for(const d of [1,-1]){
     // Discrete full jump from 41 px before the lip at walking speed.
     const target=d>0?g.rightY:g.leftY;
     let x=d>0?g.left-41:g.right+41,y=d>0?g.leftY:g.rightY,vy=-M.jump;
     for(let f=0;f<100;f++){
       x+=d*M.walk/60;vy+=950/60;y+=vy/60;
       if(vy>0&&y>=target)break;
     }
     assert.ok(d>0?x>g.right:x<g.left,'Jarak lompat '+index+' bab '+level);
     assert.equal(groundAt(cfg,x)?.y,target,'Pijakan tidak tersedia');
   }
 }
 const state=new WorldState(fitSnapshot({level},cfg));
 const q={level,target:'bridge',memory:state.state.story,seals:{active:false}};
 const step=planFor(q);
 assert.equal(step.title,step.rows[step.index]);
 assert.equal(step.number,[0,6,3,2][level]);
 assert.ok(directions(q,'AKSI','').includes('tuas'));
 store.write(1,state.snapshot());
 assert.equal(fitSnapshot(store.load(1),cfg).bridgeOpen,false);
 assert.equal(state.openBridge(),true);
 assert.equal(state.openBridge(),false);
 store.write(1,state.snapshot());
 assert.equal(fitSnapshot(store.load(1),cfg).bridgeOpen,true);
 state.reset(3);
 assert.equal(state.state.bridgeOpen,false);
 assert.equal(fitSnapshot({level,checkpoint:0},cfg).bridgeOpen,false);
 assert.equal(fitSnapshot({level,checkpoint:1},cfg).bridgeOpen,true);
 assert.equal(fitSnapshot({level,checkpoint:0,checkpoints:[0,1]},cfg).bridgeOpen,true);
 console.log('Bab',level,'•',geo.pits.length-1,'jurang lompat • jembatan',w,'px • simpan, muat, ulang dan migrasi lulus.');
}
assert.equal(n,49);
console.log('Lulus. 49 jurang diuji dua arah, 3 jembatan dan sasaran tuas di jurnal.');
