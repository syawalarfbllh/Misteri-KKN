import test from 'node:test';
import assert from 'node:assert/strict';
import {Trial,readTrial,atSeal,BOOK,IDS,POSTS,FLOOR,EXIT,RUN,reflections} from '../src/encounters/Trials.js';
import {EchoTrace} from '../src/horror/Apparitions.js';
import {SafeStorage} from '../src/core/Storage.js';
import {SaveRepository} from '../src/systems/SaveRepository.js';
import {WorldState} from '../src/core/WorldState.js';
const pose={ground:true,feet:FLOOR,x:480,act:false,duck:false};
function pass(t,ms,change={}){
  const p={...pose,...change};
  for(let i=0;i<ms;i+=50)t.tick(Math.min(ms-i,50),p);
}
function until(t,mode,change={}){
  for(let i=0;i<640&&t.mode!==mode&&!t.failed;i++)pass(t,50,change);
  assert.equal(t.mode,mode);
}
const hit=(t,i)=>pass(t,20,{act:true,x:POSTS[i]});

test('Only three of nine gates require an encounter',()=>{
  const ids=[];
  for(let level=1;level<=3;level++)for(let i=0;i<3;i++)if(atSeal(level,i))ids.push([level,i,atSeal(level,i)]);
  assert.deepEqual(ids,[[2,1,'forest'],[3,0,'mirror'],[3,2,'guardian']]);
});
test('Import schema 7 without relocking cleared seals or rewriting old bytes',()=>{
  const store=new SafeStorage(()=>{throw Error('isolated');});
  const repo=new SaveRepository(store);
  const key='kkn_save_slot_v7_1';
  const old=JSON.stringify({schema:7,level:3,relays:2,story:{choice:'proof',kit:'echo'},completed:[1,2],
    savedAt:17,location:{visited:['teras-batu','lorong-abu'],flags:['lorong-abu'],spawn:'lorong-abu'}});
  store.setItem(key,old);
  const read=repo.load(1);
  assert.equal(read.schema,8);assert.equal(read.trial,null);assert.equal(read.relays,2);
  assert.equal(read.checkpoint,4);assert.equal(read.story.choice,'proof');assert.deepEqual(read.completed,[1,2]);
  assert.equal(read.savedAt,17);repo.clear(1);assert.equal(repo.load(1),null);assert.equal(store.getItem(key),old);
});
for(const key of IDS){
  test(key+' saves only valid phases at the right seal and resets on a chapter restart',()=>{
    const {level,seal,stages}=BOOK[key];
    const repo=new SaveRepository(new SafeStorage(()=>{throw Error('offline');}));
    for(let stage=0;stage<stages;stage++){
      const trial={key,stage};
      repo.write(3,{level,relays:seal,trial:{...trial,left:555,life:0}});
      const state=repo.load(3);assert.deepEqual(state.trial,trial);
      const world=new WorldState(state);
      assert.deepEqual(world.snapshot().trial,trial);
      world.reset(3);assert.equal(world.state.trial,null);
      assert.equal(readTrial(trial,level,seal+1),null);assert.equal(readTrial(trial,1,seal),null);
    }
    for(const stage of [-1,stages,0.5,'1',Infinity])assert.deepEqual(readTrial({key,stage},level,seal),{key,stage:0});
  });
}
test('Hiding in place is quiet, standing is risky and a sprint is louder',()=>{
  const noise=opts=>{const t=new Trial('forest',opts);until(t,'listen',{duck:true});pass(t,400,opts);return t.noise;};
  assert.equal(noise({duck:true}),0);assert.ok(noise({fast:true})>noise({}));
  assert.ok(noise({ally:true})<noise({}));assert.ok(noise({curse:100})>noise({}));
});
test('Wrong post, airborne or wrong time never ring a bell',()=>{
  const t=new Trial('forest');hit(t,t.bell);assert.equal(t.stage,0);
  until(t,'sleep',{duck:true});hit(t,0);pass(t,50,{x:POSTS[t.bell],ground:false,act:true});assert.equal(t.stage,0);
  hit(t,2);assert.equal(t.stage,1);assert.equal(t.life,3);
});
test('Forest retry preserves the current phase and never gives a free win',()=>{
  const t=new Trial('forest',{stage:1,difficulty:'hard'});
  assert.equal(t.retry(),false);pass(t,25000);assert.ok(t.failed);
  const clock=t.total;pass(t,1000);assert.equal(t.total,clock);
  assert.equal(t.retry(),true);assert.equal(t.stage,1);assert.equal(t.hits,2);assert.equal(t.life,2);
  for(let i=1;i<3;i++){until(t,'sleep',{duck:true});hit(t,t.bell);}
  assert.ok(t.won);const old=t.total;pass(t,250);assert.equal(t.total,old);
});
test('All 360 mirror sequences have exactly one decoy and one wrong motion',()=>{
  for(let seed=0;seed<120;seed++)for(let stage=0;stage<3;stage++){
    const a=reflections(stage,seed);
    const diff=a.copies.flatMap((row,i)=>row.flatMap((v,j)=>v===a.ref[j]?[]:[[i,j]]));
    assert.deepEqual(diff,[[a.wrong,a.column]]);
    assert.equal(a.ref.length,stage+2);
  }
});
test('A replay never randomizes the answer. Wrong choices cost focus.',()=>{
  const t=new Trial('mirror',{seed:77}),a=t.clones;
  hit(t,a.wrong);assert.equal(t.stage,0);
  until(t,'choose');t.replay();assert.equal(t.mode,'watch');assert.equal(t.clones,a);
  until(t,'choose');hit(t,(a.wrong+1)%3);assert.equal(t.life,2);assert.equal(t.mode,'watch');
  until(t,'choose');hit(t,a.wrong);assert.equal(t.stage,1);
});
test('A ward stops duplicate damage and shots are not resolved on warning',()=>{
  const t=new Trial('guardian');until(t,'warning');
  assert.equal(t.life,3);pass(t,1500);assert.equal(t.life,3);
  until(t,'impact');assert.equal(t.life,2);t.hit('duplicate');assert.equal(t.life,2);
});
test('Dodge is an alternative, warnings target the initial position',()=>{
  const t=new Trial('guardian',{stage:2});until(t,'warning');
  assert.equal(t.attack,'blade');until(t,'impact',{duck:true});
  until(t,'warning');assert.equal(t.attack,'roots');assert.equal(t.targetX,480);
  until(t,'impact',{x:700});until(t,'warning');assert.equal(t.attack,'wave');
  until(t,'impact',{dodge:true});assert.equal(t.hits,0);
});
test('Ally buys more time, timeout retains the first correct symbol',()=>{
  const run=ally=>{
    const t=new Trial('guardian',{stage:1,ally});until(t,'runes',{dodge:true});
    const span=t.span;
    hit(t,t.runes.indexOf(t.order[0]));assert.equal(t.stepIndex,1);
    until(t,'ready');until(t,'runes',{dodge:true});assert.equal(t.stepIndex,1);
    hit(t,t.runes.indexOf(t.order[1]));assert.equal(t.stage,2);
    return span;
  };
  assert.equal(run(true)-run(false),2200);
});
test('Incorrect symbol consumes focus, stays on the same chain',()=>{
  const t=new Trial('guardian');until(t,'runes',{dodge:true});
  hit(t,t.runes.findIndex(x=>x!==t.order[0]));assert.equal(t.life,2);
  assert.equal(t.stage,0);assert.equal(t.stepIndex,0);
});
test('Eight hazards have space before the gate and obey their posture checks',()=>{
  assert.equal(RUN.length,8);assert.ok(RUN.at(-1)[0]<EXIT-90);
  const t=new Trial('guardian',{stage:3});
  for(const [x,k] of RUN)pass(t,30,{x,...(k==='root'?{ground:false,feet:FLOOR-55}:{duck:true})});
  assert.equal(t.hits,0);assert.equal(t.won,false);pass(t,30,{x:EXIT});assert.ok(t.won);
});
test('Escape caught in fog retries from the chase, not the first chain',()=>{
  const t=new Trial('guardian',{stage:3});
  pass(t,15000,{x:122});assert.equal(t.failed,true);t.retry();
  assert.equal(t.mode,'escape');assert.equal(t.stage,3);assert.ok(t.wall<0);
  pass(t,30,{x:RUN[0][0]});assert.equal(t.hits,4);pass(t,1350,{x:RUN[0][0]});assert.equal(t.hits,4);
});
test('Difficulty modifies focus and running speed. A stalled frame is capped.',()=>{
  const a=['easy','normal','hard'].map(difficulty=>new Trial('guardian',{stage:3,difficulty}));
  assert.deepEqual(a.map(t=>t.life),[5,3,2]);
  for(const t of a){t.tick(61000,pose);assert.equal(t.total,60);}
  assert.ok(a[0].wall<a[1].wall&&a[1].wall<a[2].wall);
});
test('The echo keeps only short-lived numeric poses and forgets teleportation',()=>{
  const a=new EchoTrace(),sprite={x:0,texture:{key:'test'},displayWidth:36,displayHeight:65};
  for(let i=0;i<200;i++){sprite.x=i;a.record(50,sprite);}
  assert.ok(a.history.length<=36);assert.equal(a.ago(1050).x,178);
  sprite.x+=300;a.record(50,sprite);assert.equal(a.ago(1050),null);assert.equal(a.history.length,1);
  a.clear();assert.equal(a.ago(0),null);
});
