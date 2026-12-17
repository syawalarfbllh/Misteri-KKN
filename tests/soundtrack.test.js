import test from 'node:test';
import assert from 'node:assert/strict';
import {Soundtrack,tracks,score} from '../src/utils/Soundtrack.js';
import {statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const tick=()=>new Promise(done=>setImmediate(done));
function setup(){
  const listeners={},media={
    calls:0,paused:true,load(){this.loads=(this.loads||0)+1;},
    addEventListener(key,cb){listeners[key]=cb;},
    play(){this.calls++;this.paused=false;return Promise.resolve();},
    pause(){this.paused=true;}
  };
  const ctx={sampleRate:1000,state:'running',nodes:0,stops:0,
    createBuffer:(ch,n)=>({getChannelData:()=>new Float32Array(n)}),
    createGain:()=>({gain:{},connect(){},disconnect(){}}),
    createBufferSource(){this.nodes++;return {connect(){},start(){},stop:()=>ctx.stops++,disconnect(){}};}
  };
  const soundtrack=new Soundtrack({create:()=>media,context:()=>ctx});
  soundtrack.select('bgm_opening');
  return {m:soundtrack,el:media,listeners,ctx};
}
test('All four distinct MP3 media URLs resolve, including spaces',()=>{
 assert.equal(new Set(Object.values(tracks)).size,4);
 for(const track of Object.values(tracks)){assert.match(track,/\.mp3$/);assert.ok(statSync(fileURLToPath(track)).size>500000);}
});
test('No recursion on unlock, same song continues through repeated requests',async()=>{
 const {m,el}=setup();assert.equal(el.calls,0);
 m.activate();m.activate();await tick();
 for(let i=0;i<100;i++){m.select('bgm_opening');m.activate();}
 assert.equal(el.calls,1);assert.equal(m.state,'playing');assert.ok(el.loop);
});
test('Blocked first play is retried on the next gesture, without a fake playing state',async()=>{
 const {m,el}=setup();const play=el.play;
 el.play=()=>Promise.reject({name:'NotAllowedError'});m.activate();await tick();
 assert.equal(m.state,'waiting');assert.equal(m.backup,null);el.play=play;
 m.activate();await tick();assert.equal(m.state,'playing');
});
test('Only the newest play promise may update the next scene',async()=>{
 const {m,el}=setup();const play=el.play;let reject;
 el.play=()=>new Promise((_,r)=>reject=r);m.activate();el.play=play;m.select('bgm_level_1');
 reject({name:'NotSupportedError'});await tick();assert.equal(m.state,'playing');assert.equal(m.failed,false);
 assert.equal(el.src,tracks.bgm_level_1);
});
test('Mute, zero volume, game pause, audition, hidden page and resume',async()=>{
 const {m,el}=setup();m.activate();await tick();el.currentTime=12;
 m.setMix(false,.3);m.activate();assert.ok(el.paused&&el.muted);
 m.setMix(true,0);assert.ok(el.paused&&el.muted);
 m.setMix(true,.4);await tick();assert.equal(el.volume,.4);assert.ok(!el.paused);
 m.paused=true;m.sync();m.activate();assert.ok(el.paused);
 m.preview=true;m.sync();await tick();assert.ok(!el.paused);
 m.hidden=true;m.sync();assert.ok(el.paused);
 m.preview=false;m.hidden=false;m.sync();assert.ok(el.paused);
 m.paused=false;m.sync();await tick();assert.equal(el.currentTime,12);assert.equal(m.state,'playing');
});
test('Stream error starts one fallback score, stops cleanly and retry reloads MP3',async()=>{
 const {m,el,listeners,ctx}=setup();m.activate();await tick();el.error={code:4};listeners.error();
 assert.equal(m.state,'backup');assert.ok(el.paused);m.activate();m.setMix(true,.55);
 assert.equal(ctx.nodes,1);assert.equal(m.backup.gain.gain.value,.55);
 m.retry();await tick();assert.equal(ctx.stops,1);assert.equal(el.loads,1);assert.equal(m.state,'playing');
});
test('Original fallback loop is audible and does not clip',()=>{
 for(const k in tracks){
  let data;
  score({sampleRate:8000,createBuffer:(c,n)=>({getChannelData:()=>data=new Float32Array(n)})},k);
  assert.ok(data.every(n=>Number.isFinite(n)&&Math.abs(n)<1));
  assert.ok(data.reduce((a,n)=>a+n*n,0)/data.length>.001);
 }
});
test('An interruption after first playback can be recovered by touching the page',async()=>{
 const {m,el}=setup();const events={};const page={addEventListener:(key,cb)=>events[key]=cb,hidden:false};m.bind(page,page);
 events.pointerdown();await tick();el.paused=true;events.touchend();await tick();assert.equal(el.calls,2);
 page.hidden=true;events.visibilitychange();events.click();assert.ok(el.paused);
 page.hidden=false;events.visibilitychange();await tick();assert.equal(el.calls,3);
});

test('Integrated AudioManager reuses one player and respects saved preferences on title, levels, pause, test and epilogue',async()=>{
 const events={},ram=new Map([['kkn_music_enabled','false'],['kkn_music_volume','0']]);
 const page={hidden:false,addEventListener:(k,fn)=>events[k]=fn};
 const props=['window','document','Audio','localStorage'];
 const original=props.map(p=>Object.getOwnPropertyDescriptor(globalThis,p));
 let count=0,element;
 class Media{
  constructor(){this.paused=true;this.started=[];count++;element=this;}
  play(){this.started.push(this.src);this.paused=false;return Promise.resolve();}
  addEventListener(){}
  pause(){this.paused=true;}
  load(){this.paused=true;}
 }
 try{
  for(const [k,v] of Object.entries({window:page,document:page,Audio:Media,
    localStorage:{getItem:k=>ram.get(k)??null,setItem:(k,v)=>ram.set(k,v)}})){
   Object.defineProperty(globalThis,k,{value:v,configurable:true});
  }
  const {default:manager}=await import('../src/utils/AudioManager.js');
  manager.playMusic({},'bgm_opening');events.pointerdown();await tick();
  assert.ok(element.paused);assert.equal(manager.music.status,'Musik nonaktif');
  manager.setMusicVolume(.65);manager.setMusicEnabled(true);manager.audition(true);await tick();
  assert.equal(manager.music.status,'Musik diputar');assert.equal(element.volume,.65);
  assert.equal(ram.get('kkn_music_enabled'),'true');assert.equal(ram.get('kkn_music_volume'),'0.65');
  manager.audition(false);
  for(const key of ['bgm_level_1','bgm_level_2','bgm_level_3','bgm_opening']){
   manager.playMusic({},key);await tick();
   assert.equal(element.started.at(-1),tracks[key]);
   manager.pauseMusic();events.click();assert.ok(element.paused);
   manager.audition(true);await tick();assert.ok(!element.paused);
   manager.audition(false);assert.ok(element.paused);
   manager.resumeMusic();await tick();assert.ok(!element.paused);
  }
  manager.stopMusic();events.focus();assert.ok(element.paused);assert.equal(count,1);
 }finally{
  props.forEach((prop,i)=>{if(original[i])Object.defineProperty(globalThis,prop,original[i]);else delete globalThis[prop];});
 }
});
