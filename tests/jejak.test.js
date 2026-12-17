import test from 'node:test';
import assert from 'node:assert/strict';
import { Call, routes } from '../src/story/Call.js';
import { begin, bookmark, lastGate, chapter, rememberStart, finishChapter, badges, bossMedal, award, latest, sideRepository } from '../src/story/Journey.js';
import { GameSession } from '../src/core/GameSession.js';
import { storage, SafeStorage } from '../src/core/Storage.js';
import { saveRepository,slotKey } from '../src/systems/SaveRepository.js';
import { WorldState,sanitizeSnapshot } from '../src/core/WorldState.js';
import { Trial,POSTS,EXIT,FLOOR } from '../src/encounters/Trials.js';
import { choose,cleanStory } from '../src/story/Signal.js';
import { readArchive,recordEnding } from '../src/story/Archive.js';
import { LINKS,connect } from '../src/story/CaseFile.js';

const isolated=()=>new SafeStorage(()=>{throw Error('Storage blocked')});
function gateway(){
  const s=sanitizeSnapshot({level:3,lives:3,relays:3,story:{rescued:true,choice:'proof',
    file:{proof:[0,1,2],jobs:['shared','shared','shared'],naya:'truth'}},
    survival:{helped:[1,2,3]},archive:{1:[0,1,2],2:[0,1,2]},pages:[0,1,2]});
  LINKS.forEach(({pair},i)=>assert.equal(connect(s.story,...pair),i));
  return s;
}
for(const [id,seq] of Object.entries({off:[3,4],bait:[2,3,4],names:[4,3,0,1,2]})){
  test('Radio • '+id+' guards against invalid, wrong and repeated input',()=>{
    const c=new Call(id);
    assert.deepEqual(routes[id].seq,seq);
    assert.equal(c.press(-1),'invalid');assert.equal(c.press('3'),'invalid');
    assert.equal(c.press(0),'wrong');assert.equal(c.index,0);
    seq.forEach((i,n)=>assert.equal(c.press(i),n+1===seq.length?'done':'right'));
    assert.equal(c.press(0),'invalid');assert.ok(c.done);
  });
}
test('Evidence is required for the five-name route',()=>{
  const m=cleanStory({rescued:true},3);
  assert.equal(choose(m,3,'verdict','names'),'needClues');
  assert.equal(m.file.end,null);
});
test('An empty or damaged collection cannot create a bonus save',()=>{
  const s=isolated();
  s.setItem('kkn_jejak_v1_medals','{broken');
  assert.deepEqual(badges(s),[]);
  for(const kind of ['gate','plus','replay','bogus'])assert.equal(begin(kind,1,3,s),null);
  assert.equal(bookmark({...gateway(),relays:2},s),false);
  assert.equal(lastGate(s),null);
  assert.throws(()=>sideRepository('campaign',s));
  assert.throws(()=>new Call('constructor'));
});
test('Resuming a chapter after a checkpoint preserves its original opening',()=>{
  const s=isolated(),run={mode:'campaign',slot:2,world:new WorldState({level:2,score:62,story:{kit:'echo'}})};
  rememberStart(run,false,s);
  run.world.state.checkpoint=2;run.world.state.score=202;
  rememberStart(run,true,s);
  assert.equal(chapter(2,s),null);
  run.world.state.story.choice='proof';finishChapter(run,s);
  assert.equal(chapter(2,s).score,62);assert.equal(chapter(2,s).story.kit,'echo');
  assert.equal(chapter(2,s).checkpoint,null);
  assert.equal(begin('replay',2,4,s).lives,4);
  assert.deepEqual(finishChapter({mode:'practice'},s),[]);
});
test('All five endings, all twelve awards and a reusable bookmark',()=>{
  const s=isolated(),gate=gateway();
  for(const level of [1,2]){
    const world=new WorldState({level,story:{kit:'light',heard:true,warned:true,loops:1,choice:'guide'}});
    finishChapter({mode:'campaign',world},s);
  }
  assert.ok(bookmark(gate,s));
  for(const [id,option] of [['together','names'],['home','off'],['empty','off'],['rope','bait'],['alone','bait']]){
    const state=begin('gate',3,3,s);
    if(id==='empty')state.story.file.jobs[0]='away';
    if(id==='alone')state.story.file.naya='quiet';
    assert.equal(choose(state.story,3,'verdict',option),'decided');
    assert.equal(choose(state.story,3,'verdict','off'),'invalid');
    state.story.file.returned=id==='empty'?[]:[1,2,3];
    const run={world:new WorldState(state),mode:'campaign',variant:'gate'};
    finishChapter(run,s);
    assert.equal(latest(s),id);assert.equal(lastGate(s).story.file.end,null);
    if(id==='together')finishChapter({...run,variant:'plus'},s);
  }
  assert.equal(readArchive(s).length,5);
  for(const key of ['forest','mirror','guardian']){
    for(const bad of [{hits:1},{retries:1},{won:false}])assert.deepEqual(bossMedal({key,won:true,...bad},0,s),[]);
    assert.deepEqual(bossMedal({key,won:true},1,s),[]);
    assert.equal(bossMedal({key,won:true},0,s).length,1);
  }
  assert.equal(badges(s).length,12);assert.deepEqual(award(['desa','fake'],s),[]);
});
test('Three campaign saves survive all bonus modes and chapter transitions',()=>{
  storage.persistent=false;
  const run={mode:'campaign',slot:2,world:new WorldState({level:1})};
  rememberStart(run,false);
  run.world.state.story=cleanStory({kit:'light',loops:1,heard:true,warned:true},1);
  finishChapter(run);recordEnding('rope');bookmark(gateway());
  for(const i of [1,2,3])saveRepository.write(i,{level:i,score:i*43,lives:3},[]);
  const original=[1,2,3].map(i=>storage.getItem(slotKey(i)));
  for(const variant of ['plus','replay','gate']){
    const resume=begin(variant,1,3);
    if(variant==='plus'){
      assert.equal(resume.survival.ward,true);assert.equal(resume.survival.curse,18);
      for(const id of ['pelita','perban'])assert.equal(resume.survival.bag[id],1);
    }
    const session=new GameSession({mode:'campaign',variant,resume,level:resume.level,slot:1},{exploration:true},3);
    assert.ok(!session.allowsRewards);session.world.state.score=577;session.save();
    assert.equal(sideRepository(variant).load().score,577);
    session.complete(4);
    if(variant==='gate'){assert.equal(sideRepository(variant).load(),null);assert.ok(lastGate())}
    else{assert.equal(session.nextData(2,577).variant,variant);assert.equal(sideRepository(variant).load().level,2)}
    session.dispose();
  }
  assert.deepEqual([1,2,3].map(i=>storage.getItem(slotKey(i))),original);
});
for(const difficulty of ['easy','normal','hard'])for(const plus of [true,false])for(const key of ['forest','mirror','guardian']){
  test(['Ideal-input boss simulation',key,difficulty,plus?'plus':'story'].join(' • '),()=>{
    const boss=new Trial(key,{plus,difficulty,curse:90});
    if(plus)assert.equal(boss.speed,new Trial(key,{difficulty}).speed*1.1);
    let x=200;
    for(let frame=0;frame<2000&&!boss.won&&!boss.failed;frame++){
      let act=false;
      if(boss.mode==='sleep'){x=POSTS[boss.bell];act=true}
      if(boss.mode==='choose'){x=POSTS[boss.clones.wrong];act=true}
      if(boss.mode==='runes'){x=POSTS[boss.runes.indexOf(boss.order[boss.stepIndex])];act=true}
      if(boss.mode==='escape')x=Math.min(EXIT,x+12);
      boss.tick(50,{x,act,ground:true,duck:true,dodge:boss.mode==='warning'||boss.mode==='escape',feet:FLOOR});
    }
    assert.equal(boss.won,true);assert.equal(boss.hits,0);
  });
}
