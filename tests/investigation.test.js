import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanStory,choose,objective,rewind} from '../src/story/Signal.js';
import {JOBS,LINKS,FINALS,discovered,connect,team,finale,endingText,fromNotes} from '../src/story/CaseFile.js';
import {recordEnding,readArchive} from '../src/story/Archive.js';
import {SafeStorage} from '../src/core/Storage.js';
import {WorldState} from '../src/core/WorldState.js';
import {SaveRepository} from '../src/systems/SaveRepository.js';
import {LEVEL_CONFIGS} from '../src/config/levels.js';
import {groundAt} from '../src/world/Geometry.js';
import {dialogue} from '../src/story/Dialogues.js';
import {advance} from '../src/survival/Condition.js';
import {fresh} from '../src/survival/Supplies.js';

const store=()=>new SafeStorage(()=>{throw Error('memory')});
function saved(level=3,over={}){
  return cleanStory({kit:'light',heard:true,loops:1,warned:true,choice:'guide',rescued:true,...over},level);
}
function all(){return saved(3,{file:{proof:[0,1,2]}});}
test('No fake proof, optional job or gate verdict before the first signal',()=>{
 const m=cleanStory({file:{proof:[0,1,2],jobs:['shared','shared','away'],naya:'truth',links:[1,2,0],end:'names'}});
 assert.deepEqual(m,cleanStory());
 assert.equal(choose(m,1,'friend','away'),'invalid');assert.equal(choose(m,1,'object','keep'),'invalid');
 assert.equal(choose(m,1,'verdict','off'),'invalid');
});
for(let level=1;level<=3;level++){
 test('Cooperation is permanent and never awards trust twice in chapter '+level,()=>{
  const m=saved(level),i=level-1;
  assert.ok(groundAt(LEVEL_CONFIGS[level],JOBS[i].x));
  assert.equal(choose(m,level,'friend','search'),'search');
  assert.equal(choose(m,level,'friend','away'),'invalid');
  assert.equal(choose(m,level,'object','share'),'share');
  assert.equal(choose(m,level,'object','keep'),'invalid');
  assert.equal(team(m)[i].trust,2);assert.equal(team(m,[level])[i].trust,3);
  assert.deepEqual(cleanStory(m,level),m);assert.deepEqual(m.file.proof,[i]);
 });
 test('Lost contact recovers via a delivery in chapter '+level,()=>{
  const m=saved(level),i=level-1;
  assert.equal(choose(m,level,'friend','away'),'away');
  assert.ok(team(m)[i].missing);assert.ok(!team(m,[level])[i].missing);
  assert.equal(choose(m,level,'object','share'),'invalid');
  assert.equal(choose(m,level,'friend','away'),'invalid');
  const n=saved(level);assert.equal(choose(n,level,'object','keep'),'keep');assert.ok(team(n)[i].missing);
  assert.deepEqual(n.file.proof,[i]);
 });
}
test('Archive reconstruction needs two different valid notes and is idempotent',()=>{
 const m=saved();assert.ok(!fromNotes(m,3,[0,0],{1:[-1,3,1]}));
 assert.ok(fromNotes(m,3,[2,0],{1:[1,0],2:[2,1]}));assert.deepEqual(m.file.proof,[0,1,2]);
 assert.ok(!fromNotes(m,3,[1,0],{1:[0,1]}));assert.equal(team(m)[1].trust,1);
});
test('All fifteen possible distinct pairs have exactly three solutions, both orders work',()=>{
 for(let a=0;a<6;a++)for(let b=a+1;b<6;b++){
  const m=all(),key=LINKS.findIndex(l=>l.pair.includes(a)&&l.pair.includes(b));
  const result=connect(m,a,b);assert.equal(result,key<0?'wrong':key);
  assert.equal(connect(m,b,a),key<0?'wrong':'known');
  assert.equal(m.file.links.length,key>=0?1:0);
 }
});
test('Invalid pairs and same card are rejected, missing clue does not solve a question',()=>{
 const m=saved(1);for(const id of [0,4,-1,'4',1.5,10])assert.equal(connect(m,0,id),'invalid');
 assert.ok(!m.file.links.length);assert.ok(!discovered(m)[4]);
});
test('Door cannot be skipped or relocked by replaying old input',()=>{
 const m=all();assert.equal(objective(m,3),'verdict');
 assert.equal(choose(m,3,'verdict','names'),'needClues');
 for(const l of LINKS)connect(m,...l.pair);
 assert.equal(choose(m,3,'verdict','names'),'decided');
 assert.equal(objective(m,3),'goal');assert.equal(choose(m,3,'verdict','off'),'invalid');
 assert.equal(choose(m,3,'friend','away'),'invalid');assert.equal(connect(m,0,4),'invalid');
 assert.deepEqual(cleanStory(m,3),m);
});
test('Invalid links, duplicate choices and unearned finale dropped from storage',()=>{
 const m=saved(3,{file:{proof:[0,0,88],jobs:['shared','shared','bad'],links:[0,1,2,1],end:'names'}});
 assert.deepEqual(m.file.jobs,['shared','new','new']);assert.deepEqual(m.file.links,[1]);
 assert.equal(m.file.end,null);
});
test('Confiding in Naya requires choosing the signal first, cannot be repeated',()=>{
 const m=saved(2,{choice:null});assert.equal(choose(m,2,'naya','truth'),'invalid');
 choose(m,2,'cabin','proof');assert.equal(choose(m,2,'naya','truth'),'truth');
 assert.equal(choose(m,2,'naya','quiet'),'invalid');assert.equal(team(m)[3].trust,3);
});
test('Sinta lowers sanity loss only when hunted, without cancelling fog',()=>{
 const a=fresh(),b=fresh();
 for(const [s,guidance] of [[a,false],[b,true]])for(let i=0;i<20;i++)advance(s,50,{guidance,hunted:true,miasma:true});
 assert.ok(Math.abs(a.sanity-75)<.01&&Math.abs(b.sanity-78)<.01);assert.equal(a.curse,b.curse);
});
for(const [outcome,action,naya,jobs] of [['home','off',null,[]],['empty','off',null,['away']],['rope','bait','truth',[]],['alone','bait','quiet',[]],['together','names','quiet',['away']]]){
 test('Ending '+outcome+' is reachable and survives serialization',()=>{
   const m=saved(3,{file:{naya,jobs,proof:[0,1,2],links:[0,1,2]}});
   assert.equal(choose(m,3,'verdict',action),'decided');
   const restored=cleanStory(JSON.parse(JSON.stringify(m)),3);
   assert.equal(finale(restored),outcome);assert.equal(endingText(restored,[]).title,FINALS[outcome][0]);
   if(outcome==='empty'){assert.match(endingText(restored,[]).last,/Dimas/);assert.equal(finale(restored,[1]),'home');}
 });
}
test('Ending collection persists independently, even after clearing campaign slots',()=>{
 const s=store();const repo=new SaveRepository(s);
 assert.equal(recordEnding('fabricated',s),false);assert.deepEqual(readArchive(s),[]);
 for(const id of Object.keys(FINALS)){assert.ok(recordEnding(id,s));assert.equal(recordEnding(id,s),false);}
 repo.clear(2);assert.deepEqual(readArchive(s),Object.keys(FINALS));
});
test('Schema 5 migrates once, preserving story, inventory and the unchanged original',()=>{
 const s=store(),repo=new SaveRepository(s),v=fresh();v.ward=true;v.bag.kain=6;v.helped=[1];
 const raw=JSON.stringify({level:2,schema:5,story:{kit:'echo',choice:'proof'},survival:v,score:400,completed:[1]});
 s.setItem('kkn_save_slot_v5_1',raw);const save=repo.load(1);
 assert.equal(save.schema,6);assert.equal(save.story.choice,'proof');assert.equal(save.survival.bag.kain,6);
 assert.ok(save.survival.ward);assert.ok(team(save.story,save.survival.helped)[0].ready);
 assert.equal(objective(save.story,2),'goal');repo.clear(1);assert.equal(repo.load(1),null);
 assert.equal(s.getItem('kkn_save_slot_v5_1'),raw);
});
test('Cleared v5 and completed v5 campaigns do not reappear in v6',()=>{
 const s=store(),repo=new SaveRepository(s);
 s.setItem('kkn_imported_v5_2','1');s.writeJSON('kkn_save_slot_v4_2',{level:1,schema:4});
 assert.equal(repo.load(2),null);
});
test('Choice, link and proof stay independent of snapshot mutation, retry and bell',()=>{
 const m=all();connect(m,0,4);choose(m,3,'object','share');
 const world=new WorldState({level:3,story:m});const copy=world.snapshot();copy.story.file.jobs[2]='away';
 world.reset(3);assert.equal(world.state.story.file.jobs[2],'shared');assert.deepEqual(world.state.story.file.links,[0]);
 const v=saved(1,{file:{proof:[0]}});rewind(v);assert.deepEqual(v.file.proof,[0]);
});
test('Journal always supplies a readable direction and six dialogue sites have exits',()=>{
 const m=saved();
 for(const site of ['journal','friend','object','naya','gate','verdict']){
  const page=dialogue(m,3,site);assert.ok(page.options.length>=2&&page.options.length<=3&&page.text.length>22);
 }
});
