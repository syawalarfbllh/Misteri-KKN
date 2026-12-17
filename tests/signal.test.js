import test from 'node:test';
import assert from 'node:assert/strict';
import {DURATION,CODES,PLACES,objective,cleanStory,choose,rewind,runClock,clock} from '../src/story/Signal.js';
import {dialogue} from '../src/story/Dialogues.js';
import {LEVEL_CONFIGS} from '../src/config/levels.js';
import {groundAt} from '../src/world/Geometry.js';
import {SafeStorage} from '../src/core/Storage.js';
import {SaveRepository,slotKey} from '../src/systems/SaveRepository.js';
import {fitSnapshot,WorldState} from '../src/core/WorldState.js';

const memory=()=>new SafeStorage(()=>{throw Error('In-memory test storage');});
test('Clock runs for 90 seconds of active time only after accepting a kit',()=>{
  const m=cleanStory();assert.equal(clock(m),'17.56.00');
  assert.equal(runClock(m,1,1000),false);assert.equal(m.remaining,DURATION);
  assert.equal(choose(m,1,'dimas','light'),'start');runClock(m,1,45000);
  assert.equal(clock(m),'17.58.00');runClock(m,2,DURATION);assert.equal(m.remaining,45000);
  assert.ok(runClock(m,1,45000));assert.equal(clock(m),'18.00.00');
  rewind(m);assert.equal(m.kit,'light');assert.equal(m.loops,1);
  assert.equal(m.remaining,DURATION);assert.equal(objective(m,1),'tower');
});
test('Expired attempts cannot skip the knowledge loop after recording',()=>{
  const m=cleanStory({kit:'echo'});rewind(m);
  assert.equal(choose(m,1,'tower','remember'),'remember');
  assert.equal(choose(m,1,'dimas',CODES[1]),'invalid');
  const saved=cleanStory(m);assert.equal(objective(saved,1),'rewind');
  assert.equal(choose(saved,1,'journal','rewind'),'rewind');
  rewind(saved);assert.equal(objective(saved,1),'dimas');
  assert.equal(choose(saved,1,'journal','rewind'),'invalid');
});
for(const [kit,code] of [['light',0],['echo',1]]){
  for(const [choice,answer] of [['guide','lamp'],['proof','tape']]){
    test('Campaign rules survive save and load for '+kit+' / '+choice,()=>{
      const m=cleanStory();assert.equal(choose(m,1,'gate',answer),'invalid');
      assert.equal(choose(m,1,'dimas',kit),'start');assert.equal(choose(m,1,'dimas',kit),'invalid');
      assert.ok(dialogue(m,1,'tower').text.includes(CODES[code]));
      assert.equal(choose(m,1,'tower','rewind'),'rewind');rewind(m);
      assert.ok(dialogue(m,1,'journal').text.includes(CODES[code]));
      assert.equal(choose(m,1,'dimas',CODES[2]),'wrong');assert.equal(m.warned,false);
      assert.equal(choose(m,1,'dimas',CODES[code]),'warned');
      assert.equal(objective(m,1),'goal');assert.equal(runClock(m,1,90001),false);
      const forest=cleanStory(m,2);assert.equal(objective(forest,2),'cabin');
      assert.equal(choose(forest,2,'cabin',choice),'choice');assert.equal(objective(forest,2),'goal');
      assert.equal(choose(forest,2,'cabin',choice),'invalid');
      const gate=cleanStory(forest,3);assert.equal(gate.kit,kit);assert.equal(gate.choice,choice);
      assert.equal(choose(gate,3,'gate','knock'),'wrong');assert.equal(objective(gate,3),'gate');
      assert.equal(choose(gate,3,'gate',answer),'rescue');assert.equal(objective(gate,3),'verdict');
      assert.equal(choose(gate,3,'verdict','off'),'decided');assert.equal(objective(gate,3),'goal');
      assert.equal(choose(gate,3,'gate',answer),'invalid');
    });
  }
}
test('Invalid snapshots cannot grant a complete quest in the first chapter',()=>{
  const m=cleanStory({kit:'fake',loops:-1,warned:true,heard:true,rescued:true,choice:'guide',remaining:-10});
  assert.deepEqual(m,cleanStory());assert.equal(objective(m,1),'dimas');
  const restored=cleanStory({kit:'echo',loops:1001,remaining:1e8});assert.equal(restored.loops,999);
  assert.equal(restored.remaining,DURATION);
});
test('Every mission station lies on valid ground with room to stop',()=>{
  for(const {x,level} of Object.values(PLACES)){
    const config=LEVEL_CONFIGS[level],floor=groundAt(config,x);
    assert.ok(floor&&x-floor.start>40&&floor.end-x>40);
  }
});
test('Migration copies a schema 3 slot once, leaving original bytes untouched',()=>{
  const storage=memory(),repo=new SaveRepository(storage,()=>123);
  const raw=JSON.stringify({schema:3,level:2,coins:[1],jamus:[0],ghosts:[2],pages:[1],score:60,completed:[1],savedAt:45,
    location:{flags:['rumah-tua'],visited:['hutan-larangan','rumah-tua'],spawn:'rumah-tua'}});
  storage.setItem('kkn_save_slot_v3_2',raw);const save=repo.load(2);
  assert.equal(save.schema,8);assert.equal(save.migrated,true);assert.equal(save.savedAt,45);
  assert.equal(save.checkpoint,1);assert.deepEqual(save.completed,[1]);assert.equal(save.score,60);
  assert.deepEqual(save.earnedJamus,[0]);assert.deepEqual(save.earnedGhosts,[2]);
  assert.equal(objective(save.story,2),'cabin');assert.ok(storage.getItem(slotKey(2)));
  repo.clear(2);assert.equal(repo.load(2),null);assert.equal(storage.getItem('kkn_save_slot_v3_2'),raw);
});
test('Third chapter saves without a story can still reach the gate using a journal clue',()=>{
  const m=cleanStory(undefined,3);
  assert.equal(objective(m,3),'gate');assert.match(dialogue(m,3,'journal').text,/lampu/);
  assert.equal(choose(m,3,'gate','lamp'),'rescue');
});
test('Old slots already cleared in v3 stay empty',()=>{
  const storage=memory(),repo=new SaveRepository(storage);
  storage.writeJSON('kkn_save_slot_v2_3',{schema:2,level:2});storage.setItem('kkn_imported_v3_3','1');
  assert.equal(repo.load(3),null);
});
test('Snapshots keep stable evidence and sanitize enemy and jamu awards',()=>{
  const w=new WorldState(fitSnapshot({level:1,story:{kit:'echo',loops:1,heard:true},jamus:[1],earnedJamus:[-5,99],earnedGhosts:[1,1,77]},LEVEL_CONFIGS[1]));
  assert.deepEqual(w.state.earnedJamus,[1]);assert.deepEqual(w.state.earnedGhosts,[1]);
  const snap=w.snapshot();snap.story.kit='light';assert.equal(w.state.story.kit,'echo');
  w.reset(3);assert.equal(w.state.story.kit,'echo');assert.equal(w.state.story.heard,true);
  assert.deepEqual(w.state.earnedGhosts,[]);assert.equal(w.state.score,0);
});
