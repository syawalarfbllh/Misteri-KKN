import test from 'node:test';
import assert from 'node:assert/strict';
import { EventBus, EVENTS } from '../src/core/EventBus.js';
import { SafeStorage } from '../src/core/Storage.js';
import { WorldState, sanitizeSnapshot, fitSnapshot } from '../src/core/WorldState.js';
import { GameSession } from '../src/core/GameSession.js';
import { SaveRepository, LEGACY_KEY, slotKey } from '../src/systems/SaveRepository.js';
import { LEVEL_CONFIGS } from '../src/config/levels.js';
import { calculateLevelRating } from '../src/config/gameBalance.js';
const fake = () => {
  const m = new Map();
  const backend = { getItem:k=>m.get(k)??null, setItem:(k,v)=>m.set(k,String(v)), removeItem:k=>m.delete(k) };
  const store = new SafeStorage(()=>backend);
  return { store, repository: new SaveRepository(store,()=>123456) };
};
const config = LEVEL_CONFIGS[1];
const start = (repo,data={})=>new GameSession({level:1,score:0,...data},LEVEL_CONFIGS[data.level??1],3,repo);

test('EventBus unsubscribe is idempotent and cleanup removes handlers',()=>{
  const b=new EventBus(); let n=0; const off=b.on('x',v=>n+=v); b.emit('x',2);off();off();b.emit('x',3);assert.equal(n,2);b.on('x',()=>n++);b.clear();b.emit('x');assert.equal(n,2);
});
test('world collects once, dispatches events and returns detached snapshots',()=>{
  const bus=new EventBus();let n=0;bus.on(EVENTS.COLLECT,()=>n++);const w=new WorldState({level:1},bus);
  assert.equal(w.collect('coins',0),true);assert.equal(w.collect('coins',0),false);assert.equal(n,1);const copy=w.snapshot();copy.coins.push(1);assert.deepEqual(w.snapshot().coins,[0]);
});
test('world checkpoint revisit uses last touched checkpoint, retains visited set',()=>{
  const w=new WorldState({level:1});assert.ok(w.reachCheckpoint(0));assert.ok(w.reachCheckpoint(1));assert.ok(w.reachCheckpoint(0));assert.equal(w.reachCheckpoint(0),false);assert.deepEqual(w.snapshot().checkpoints,[0,1]);assert.equal(w.snapshot().checkpoint,0);
});
test('world sanitization clamps invalid values and excludes unknown ids',()=>{
  const s=fitSnapshot({level:99,score:-1,lives:999,deaths:-8,checkpoint:100,coins:[0,0,-1,900,1.5],jamus:null},config);
  assert.equal(s.level,1);assert.equal(s.score,0);assert.equal(s.lives,5);assert.equal(s.deaths,0);assert.equal(s.checkpoint,null);assert.deepEqual(s.coins,[0]);
  assert.deepEqual(sanitizeSnapshot(null).coins,[]);
});
test('storage fallback handles blocked browser storage without crashing',()=>{
  const store=new SafeStorage(()=>{throw Error('blocked')});assert.equal(store.getItem('a'),null);assert.equal(store.setItem('a','1'),false);assert.equal(store.getItem('a'),'1');store.removeItem('a');assert.equal(store.getItem('a'),null);
});
test('three slots save, switch and clear independently',()=>{
  const {repository:r}=fake();r.write(1,{level:1,score:10});r.write(2,{level:2,score:20},[1]);r.select(3);assert.equal(r.load(),null);r.write(3,{level:3,score:30});assert.equal(r.list().filter(x=>x.save).length,3);r.clear(2);assert.equal(r.load(2),null);assert.equal(r.load(1).score,10);assert.equal(r.load(3).score,30);
});
test('legacy save migrates once, retains original and avoids score duplication',()=>{
  const {store,repository:r}=fake();store.writeJSON(LEGACY_KEY,{level:2,score:500,completed:[1],savedAt:42});const s=r.load(1);assert.equal(s.level,2);assert.equal(s.score,0);assert.deepEqual(s.completed,[1]);assert.equal(s.migrated,true);assert.equal(store.readJSON(LEGACY_KEY).score,500);r.clear(1);assert.equal(r.load(1),null);
});
test('corrupt or unsupported saves are ignored without throwing',()=>{
  const {store,repository:r}=fake();store.setItem(slotKey(1),'{');assert.equal(r.load(1),null);store.writeJSON(slotKey(1),{schema:999,level:1});assert.equal(r.load(1),null);store.writeJSON(slotKey(1),{schema:2,level:99});assert.equal(r.load(1),null);
});
test('campaign checkpoint resume restores pickups, enemy ids, lives, deaths and score',()=>{
  const {repository:r}=fake();const game=start(r);game.world.collect('coins',0);game.world.collect('jamus',0);game.world.collect('ghosts',1);game.world.reachCheckpoint(1);game.world.updateVitals({score:110,lives:2,deaths:1});game.save();
  const resume=start(r,{resume:r.load()});assert.equal(resume.world.state.score,110);assert.equal(resume.world.state.lives,2);assert.equal(resume.world.state.deaths,1);assert.equal(resume.world.state.checkpoint,1);assert.deepEqual(resume.world.state.jamus,[0]);assert.deepEqual(resume.world.state.ghosts,[1]);assert.equal(resume.world.collect('coins',0),false);
});
test('checkpoint reset restores level start score and clears ids without erasing carried progress',()=>{
  const {repository:r}=fake();const g=start(r,{level:2,score:180});g.world.collect('coins',0);g.world.reachCheckpoint(0);g.world.updateVitals({score:200,deaths:3,lives:1});g.world.reset(3,true);g.save();const s=r.load();assert.equal(s.score,180);assert.equal(s.deaths,3);assert.equal(s.checkpoint,null);assert.deepEqual(s.coins,[]);
});
test('practice and editor never modify campaign, editor never earns rewards',()=>{
  const {repository:r}=fake();r.write(1,{level:2,score:50});const before=r.load();for(const mode of ['practice','editor']){const g=start(r,{mode});g.world.updateVitals({score:999});assert.equal(g.save(),null);assert.equal(g.complete(3),true);assert.deepEqual(r.load(),before);assert.equal(g.allowsRewards,mode==='practice');}
});
test('campaign completion advances once; replay from result is practice',()=>{
  const {repository:r}=fake();const g=start(r);g.world.updateVitals({score:120});assert.equal(g.complete(3),true);assert.equal(g.complete(3),false);assert.equal(g.save(),null);assert.equal(r.load().level,2);assert.equal(r.load().levelStartScore,120);assert.deepEqual(r.load().completed,[1]);assert.equal(g.nextData(1,0).mode,'practice');assert.equal(g.nextData(2,120).mode,'campaign');
});
test('final completion clears only the active campaign slot',()=>{
  const {repository:r}=fake();r.write(1,{level:3},[1,2]);r.write(2,{level:1,score:25});const g=start(r,{level:3,slot:1,resume:r.load(1)});g.complete(3);assert.equal(r.load(1),null);assert.equal(r.load(2).score,25);
});
test('rating thresholds and all official level structures',()=>{
  assert.equal(calculateLevelRating(8,10,0).stars,3);assert.equal(calculateLevelRating(5,10,2).stars,2);assert.equal(calculateLevelRating(10,10,3).stars,1);for(const c of Object.values(LEVEL_CONFIGS)){assert.ok(c.grounds.length);assert.ok(c.checkpoints.length);assert.ok(c.coins.length);assert.ok(c.goalX>c.spawnPoint.x);}
});

import { DebugTrace } from '../src/core/DebugTrace.js';
import { validateLevel, assertValidLevel } from '../src/data/LevelValidator.js';
test('debug trace bounds history, snapshots are detached and disposal stops tracing',()=>{
  const bus=new EventBus();const trace=new DebugTrace(bus,true,2);bus.emit(EVENTS.COLLECT,{id:1});bus.emit(EVENTS.COLLECT,{id:2});bus.emit(EVENTS.COLLECT,{id:3});const entries=trace.snapshot();assert.equal(entries.length,2);assert.equal(entries[0].payload.id,2);entries[0].payload.id=99;assert.equal(trace.snapshot()[0].payload.id,2);trace.dispose();bus.emit(EVENTS.COLLECT,{id:4});assert.equal(trace.snapshot().at(-1).payload.id,3);
});
test('level validation accepts all originals and rejects corrupt geometry',()=>{
  for(const c of Object.values(LEVEL_CONFIGS)) assert.deepEqual(validateLevel(c),[]);
  assert.throws(()=>assertValidLevel({...config,grounds:[{start:20,end:10,y:300}]}),/grounds/);
  assert.throws(()=>assertValidLevel({...config,ghosts:null}),/ghosts/);
  assert.throws(()=>assertValidLevel({...config,spawnPoint:{x:-20,y:250}}),/spawnPoint/);
});
