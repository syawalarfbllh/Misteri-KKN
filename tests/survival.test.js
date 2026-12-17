import test from 'node:test';
import assert from 'node:assert/strict';
import {RAW,GOODS,RECIPES,fresh,cleanSurvival,nextChapter,restartChapter,loop,collect,
  craft,barter,equip,consume,basket,contribution,limit} from '../src/survival/Supplies.js';
import {advance,injury,frightened,noiseOf,perception,relieve} from '../src/survival/Condition.js';
import {trail,inFog} from '../src/survival/Trails.js';
import {groundAt} from '../src/world/Geometry.js';
import {LEVEL_CONFIGS} from '../src/config/levels.js';
import {GameSession} from '../src/core/GameSession.js';
import {SafeStorage} from '../src/core/Storage.js';
import {SaveRepository,slotKey} from '../src/systems/SaveRepository.js';

function isolated(){
  const store=new SafeStorage(()=>{throw new Error('test memory');});
  return new SaveRepository(store,()=>1207);
}
function noChange(state,action){
  const before=structuredClone(state);
  assert.equal(action().ok,false);assert.deepEqual(state,before);
}
function stock(){
  const v=fresh();for(const id of RAW)v.bag[id]=8;return v;
}
test('New bags contain 10 dedicated slots, one quick item and independent chapter entry data',()=>{
  const v=fresh(),other=fresh();
  assert.equal(Object.keys(v.bag).length,10);assert.equal(v.quick,'wedang');
  v.bag.kain=0;assert.equal(other.bag.kain,2);assert.equal(v.entry.bag.kain,2);
  assert.equal(v.bag.wedang,1);assert.equal(v.sanity,100);assert.equal(v.curse,0);
});
for(const id of GOODS){
  test('Recipe '+id+' consumes its precise cost and respects both stock and output cap',()=>{
    const v=stock(),start={...v.bag};assert.ok(craft(v,id).ok);
    for(const key of RAW)assert.equal(v.bag[key],start[key]-(RECIPES[id].cost[key]||0));
    assert.equal(v.bag[id],start[id]+1);v.bag[id]=3;
    noChange(v,()=>craft(v,id));v.bag[id]=0;
    v.bag[Object.keys(RECIPES[id].cost).at(-1)]=0;
    noChange(v,()=>craft(v,id));
  });
}
test('Invalid IDs never consume, trade or add goods',()=>{
  const v=fresh();for(const key of [null,-1,'unknown','constructor','toString']){
    noChange(v,()=>equip(v,key));noChange(v,()=>craft(v,key));noChange(v,()=>consume(v,key));
    noChange(v,()=>barter(v,'kain',key,true));noChange(v,()=>basket(v,key,'return'));
  }
  noChange(v,()=>equip(v,'kain'));noChange(v,()=>basket(v,0,'loot'));
});
test('A capped pickup remains on the ground and can be collected only once after making room',()=>{
  const v=stock(),node={index:2,id:'sirih',count:2};
  noChange(v,()=>collect(v,node));craft(v,'wedang');
  assert.ok(collect(v,node).ok);assert.deepEqual(v.taken,[2]);noChange(v,()=>collect(v,node));
});
test('Barter is atomic, always 2 for 1, never off-site or against a full slot',()=>{
  const v=fresh();noChange(v,()=>barter(v,'sirih','garam',false));
  noChange(v,()=>barter(v,'kain','kain',true));v.bag.garam=9;
  noChange(v,()=>barter(v,'sirih','garam',true));v.bag.garam=1;
  assert.ok(barter(v,'sirih','garam',true).ok);assert.equal(v.bag.sirih,0);
  assert.equal(v.bag.garam,2);noChange(v,()=>barter(v,'sirih','kain',true));
});
test('No waste of medicines at full health, maximum sanity or zero curse',()=>{
  const v=stock();craft(v,'perban');craft(v,'ruwat');
  for(const lives of [0,3])noChange(v,()=>consume(v,'perban',{lives,max:3}));
  noChange(v,()=>consume(v,'wedang'));noChange(v,()=>consume(v,'ruwat'));
  v.curse=20;v.sanity=78;
  assert.equal(consume(v,'perban',{lives:1,max:3}).heal,1);
  assert.ok(consume(v,'wedang').ok&&consume(v,'ruwat').ok);assert.equal(v.curse,0);assert.equal(v.sanity,100);
});
test('Lamp, silent steps and ward never overwrite an active copy',()=>{
  for(const id of ['pelita','langkah','rajah']){
    const v=stock();craft(v,id);craft(v,id);
    assert.ok(consume(v,id).ok);assert.equal(v.bag[id],1);noChange(v,()=>consume(v,id));
  }
});
test('One ward absorbs one ghost strike but does not block a fall',()=>{
  const v=stock();craft(v,'rajah');consume(v,'rajah');
  assert.equal(injury(v,true),false);assert.equal(v.sanity,88);assert.ok(v.ward);
  assert.ok(injury(v));assert.ok(!v.ward);assert.equal(v.sanity,88);
  assert.ok(!injury(v));assert.equal(v.sanity,69);assert.equal(v.curse,7);
});
test('Both basket contents are checked before a single ingredient is changed',()=>{
  const v=fresh();v.bag.kain=8;
  noChange(v,()=>basket(v,0,'clean'));noChange(v,()=>basket(v,0,'grab'));
  v.bag.kain=3;v.bag.garam=0;noChange(v,()=>basket(v,0,'clean'));
  assert.ok(basket(v,0,'grab').ok);assert.equal(v.curse,24);assert.equal(v.bag.damar,2);
  noChange(v,()=>basket(v,0,'return'));assert.ok(basket(v,1,'return').ok);
  assert.equal(v.curse,4);assert.deepEqual(v.sealed,[0,1]);
});
test('Purifying a basket accounts for paying and receiving salt in the same action',()=>{
  const v=fresh();v.bag.garam=8;assert.ok(basket(v,1,'clean').ok);assert.equal(v.bag.garam,9);
  assert.equal(v.curse,0);assert.equal(v.bag.kain,3);
});
test('Optional requests use ready goods first, otherwise the exact recipe, only once',()=>{
  const v=fresh();craft(v,'perban');v.bag.sirih=0;v.curse=45;v.sanity=65;
  assert.ok(contribution(v,1).ok);assert.equal(v.bag.perban,0);assert.equal(v.bag.kain,1);
  noChange(v,()=>contribution(v,1));assert.equal(v.sanity,85);assert.equal(v.curse,30);
  assert.ok(contribution(v,2).ok);assert.equal(v.bag.damar,0);assert.equal(v.bag.kain,0);
  noChange(v,()=>contribution(v,3));assert.deepEqual(v.helped,[1,2]);
});
test('A bell regrows ordinary supplies only, cancels temporary buffs and retains a worn ward',()=>{
  const v=fresh();basket(v,0,'clean');v.taken=[0,2];v.ward=true;v.lamp=120;v.silent=300;
  v.sanity=36;v.curse=5;v.charge=9;v.cooldown=86;equip(v,'rajah');
  const b={...v.bag};loop(v);assert.deepEqual(v.bag,b);assert.equal(v.sanity,56);assert.equal(v.curse,23);
  assert.ok(v.ward);assert.deepEqual(v.taken,[]);assert.deepEqual(v.sealed,[0]);assert.equal(v.quick,'rajah');
  assert.deepEqual([v.lamp,v.silent,v.cooldown,v.charge],[0,0,0,100]);
});
test('Next chapter carries a safe copy and a retry discards unearned local gains',()=>{
  const v=fresh();v.sanity=50;v.curse=70;v.silent=2000;v.helped=[1];v.taken=[0,1];v.sealed=[1];v.ward=true;
  const n=nextChapter(v);assert.deepEqual([n.sanity,n.curse,n.silent],[80,60,0]);assert.ok(n.ward);
  assert.deepEqual(n.taken,[]);assert.deepEqual(n.sealed,[]);
  n.bag.kain=9;n.helped.push(2);n.ward=false;n.quick='ruwat';const r=restartChapter(n);
  assert.equal(r.bag.kain,v.bag.kain);assert.ok(r.ward);assert.deepEqual(r.helped,[1]);assert.equal(r.quick,'ruwat');
});
test('Sanitizing a snapshot drops bad stacks, unknown keys, invalid IDs and impossible chapters',()=>{
  const s=cleanSurvival({bag:{sirih:99,kain:-2,perban:4.6,keys:5},ward:'yes',helped:[3,2,1,2],
    sealed:[1,8,-1,1],taken:[2,2,13,'0',5],lamp:Infinity,silent:60000,quick:'fake',curse:142,sanity:-1},2);
  assert.deepEqual([s.bag.sirih,s.bag.kain,s.bag.perban],[9,0,3]);assert.equal(s.bag.keys,undefined);
  assert.deepEqual(s.helped,[1,2]);assert.deepEqual(s.entry.helped,[1]);assert.deepEqual(s.taken,[2,5]);
  assert.deepEqual(s.sealed,[1]);assert.equal(s.ward,false);assert.equal(s.quick,'wedang');
  assert.deepEqual([s.lamp,s.silent,s.curse,s.sanity],[0,15000,100,0]);
});
test('A schema 4 save wins over v3, preserves its original bytes and imports into v7 only once',()=>{
  const repo=isolated(),store=repo.store,raw=JSON.stringify({schema:4,level:2,completed:[1],score:930,archive:{1:[0,2]},
    story:{kit:'echo',choice:'proof',warned:true,loops:2},savedAt:42,location:{visited:['rumah-tua'],flags:['rumah-tua'],spawn:'rumah-tua'}});
  store.setItem('kkn_save_slot_v4_2',raw);store.writeJSON('kkn_save_slot_v3_2',{schema:3,level:1,score:10});
  store.setItem('kkn_imported_v4_2','1');
  const save=repo.load(2);assert.equal(save.schema,7);assert.equal(save.savedAt,42);assert.equal(save.score,930);
  assert.equal(save.story.kit,'echo');assert.equal(save.story.choice,'proof');assert.equal(save.checkpoint,1);
  assert.deepEqual(save.archive,{1:[0,2]});assert.deepEqual(save.survival,fresh());assert.ok(store.getItem(slotKey(2)));
  repo.clear(2);assert.equal(repo.load(2),null);assert.equal(store.getItem('kkn_save_slot_v4_2'),raw);
});
test('Slots deliberately cleared in v4 do not reappear from v3 or v2',()=>{
  const repo=isolated();repo.store.setItem('kkn_imported_v4_1','1');
  for(const version of [3,2])repo.store.writeJSON('kkn_save_slot_v'+version+'_1',{schema:version,level:1});
  assert.equal(repo.load(1),null);
});
test('Campaign transition via save and via direct scene change produce the same supplies',()=>{
  const repo=isolated(),g=new GameSession({mode:'campaign',level:1,slot:2},LEVEL_CONFIGS[1],3,repo);
  const v=g.world.state.survival;contribution(v,1);v.curse=42;v.sanity=44;v.ward=true;v.bag.garam=5;
  g.complete(3);const next=g.nextData(2,0),save=repo.load(2);
  assert.deepEqual(save.survival,next.survival);assert.equal(save.survival.curse,32);
  const g2=new GameSession(next,LEVEL_CONFIGS[2],3,repo);assert.deepEqual(g2.world.state.survival,save.survival);
  contribution(g2.world.state.survival,2);g2.world.reset(3);assert.deepEqual(g2.world.state.survival,save.survival);
  g.dispose();g2.dispose();
});
test('Repeated random legal and illegal actions never produce negative stacks or overflow',()=>{
  const s=fresh();let seed=12933;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
  for(let i=0;i<2500;i++){
    const k=GOODS[rnd(6)],a=RAW[rnd(4)],b=RAW[rnd(4)];
    switch(rnd(6)){
      case 0:craft(s,k);break;
      case 1:consume(s,k,{lives:1,max:3});break;
      case 2:barter(s,a,b,true);break;
      case 3:loop(s);break;
      case 4:collect(s,{index:rnd(12),id:a,count:1});break;
      default:basket(s,rnd(2),'clean');
    }
    for(const [id,n] of Object.entries(s.bag))assert.ok(Number.isInteger(n)&&n>=0&&n<=limit(id));
    assert.ok(s.curse<=100&&s.curse>=0&&s.sanity<=100&&s.sanity>=0);
  }
});

test('Both alert thresholds change detection without erasing the option to hide',()=>{
  const v=fresh();
  assert.equal(perception(v),1);v.curse=40;assert.equal(perception(v),1.13);
  v.curse=75;assert.equal(perception(v),1.26);
  v.sanity=30;assert.ok(!frightened(v));assert.equal(noiseOf(v,.12,false,false),.12);
  v.sanity=29;assert.ok(frightened(v));assert.equal(noiseOf(v,0,false,false),.32);
  assert.equal(noiseOf(v,1,true,false),0);assert.equal(noiseOf(v,0,false,true),0);
  v.silent=25;assert.equal(noiseOf(v,1,false,false),0);
});
test('Pauses and incapacitation freeze mental and active item timers',()=>{
  const v=stock();v.lamp=198;v.silent=198;const snap=structuredClone(v);
  advance(v,60,{paused:true,hunted:true});advance(v,60,{dead:true,miasma:true});
  assert.deepEqual(v,snap);advance(v,9000,{hunted:true});assert.equal(v.lamp,118);assert.equal(v.silent,118);
});
test('When a lamp expires halfway through a frame only the uncovered fraction is harmful',()=>{
  const v=fresh();v.lamp=30;advance(v,80,{miasma:true});
  assert.equal(v.lamp,0);assert.equal(v.curse,.65);assert.equal(v.sanity,99.1);
});
test('Equal exposure at different update rates produces equal damage and recovery',()=>{
  const run=(delta,n,env)=>{
    const s=fresh();for(let i=0;i<n;i++)advance(s,delta,env);return s;
  };
  const a=run(50,20,{miasma:true}),b=run(10,100,{miasma:true});
  for(const key of ['sanity','curse'])assert.ok(Math.abs(a[key]-b[key])<.00001);
  assert.equal(Math.round(a.curse),13);assert.equal(Math.round(a.sanity),82);
  for(const state of ['safe','hidden','aura']){
    const before=a.sanity,c=a.curse;advance(a,60,{miasma:true,[state]:true});
    assert.ok(a.sanity>before);assert.equal(a.curse,c);
  }
});
test('Nearby, hunted and lit exposures differ. Notes, aura and seals aid recovery',()=>{
  const v=fresh();advance(v,50,{near:true});const regular=100-v.sanity;
  v.sanity=100;advance(v,50,{near:true,light:true});assert.ok(100-v.sanity<regular);
  v.sanity=100;advance(v,50,{hunted:true});assert.ok(100-v.sanity>regular);
  v.sanity=10;v.curse=13;relieve(v,'jamu');relieve(v,'page');relieve(v,'secret');
  assert.equal(v.sanity,49);assert.equal(v.curse,0);
});
for(const id of [1,2,3]){
  const config=LEVEL_CONFIGS[id],layout=trail(id,config);
  test('Chapter '+id+' has stable IDs and grounded items with no pickups over pits',()=>{
    assert.equal(layout.nodes.length,12);assert.equal(layout.baskets.length,2);
    assert.deepEqual(layout.nodes.map(o=>o.index),Array.from({length:12},(_,i)=>i));
    assert.equal(layout.nodes.filter(o=>o.count===2).length,2);
    for(const n of [...layout.nodes,...layout.baskets]){
      assert.ok(groundAt(config,n.x)?.y===n.y||
        config.platforms.some(p=>n.x>=p.x-p.w/2&&n.x<=p.x+p.w/2&&p.y-p.h/2===n.y));
    }
  });
  test('Chapter '+id+' fog respects floor, jump, sanctuary, hide and basket boundaries',()=>{
    for(const f of layout.fog){
      assert.equal(groundAt(config,f.left),groundAt(config,f.right));
      assert.ok(inFog(layout,f.left,f.bottom));assert.ok(!inFog(layout,f.right,f.bottom));
      assert.ok(!inFog(layout,(f.left+f.right)/2,f.bottom-49));
      assert.ok(!inFog(layout,f.left,f.bottom+30));
    }
    for(const point of [...config.exploration.hiding,...config.checkpoints,...layout.baskets]){
      for(const dx of [-36,0,36])assert.ok(!inFog(layout,point.x+dx,point.y),'hazard at '+point.x);
    }
  });
}
