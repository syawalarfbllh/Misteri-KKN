import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {EventBus} from '../src/core/EventBus.js';
import {storage} from '../src/core/Storage.js';
import {prefs,change,bind,validate,DEFAULT_KEYS,hintKeys} from '../src/ui/Preferences.js';
import {PlayerInput} from '../src/gameplay/PlayerInput.js';
import {Soundtrack} from '../src/utils/Soundtrack.js';
import {Soundscape,tensionMix} from '../src/utils/Soundscape.js';

test('Malformed settings cannot replace bindings or leak campaign fields',()=>{
  for(const value of [null,undefined,[],0,'oops',{compact:0,keys:{action:'G'},slot:2}])
    assert.deepEqual(validate(value),validate(null));
  assert.equal(validate({ambient:123}).ambient,100);
  assert.equal(validate({ambient:-9}).ambient,0);
  assert.equal(validate({ambient:NaN}).ambient,60);
  assert.deepEqual(validate({keys:{...DEFAULT_KEYS,d:'E'}}).keys,DEFAULT_KEYS);
});
test('Remap rejects collisions and reserved shortcuts and can be reset',()=>{
  const original=prefs.keys;
  for(const code of ['A','H','J','K','B','X','C','O','F','L','P','R','M','TAB','ESC','ENTER','__proto__'])
    assert.ok(bind('action',code));
  assert.equal(original,prefs.keys);
  assert.equal(bind('action','G'),'');
  assert.equal(hintKeys('E / AKSI'), 'G / AKSI');
  assert.equal(hintKeys('Gerbang. A / D'),'Gerbang. A / D');
  assert.equal(storage.readJSON('kkn_presentasi_v1').keys.action,'G');
  change({keys:DEFAULT_KEYS});
});
test('PlayerInput switches cleanly on resume. Arrow and short touch taps remain available',()=>{
  const pad=new PlayerInput({input:{keyboard:{addKeys:map=>Object.fromEntries(Object.entries(map).map(([k,key])=>[k,{key,isDown:false}]))}}});
  pad.keys.action.isDown=true;assert.ok(pad.read().actionPressed);
  bind('action','V');
  assert.equal(pad.read().actionPressed,false);
  assert.equal(pad.keys.action.key,'V');
  pad.keys.right.isDown=true;pad.tapped.add('action');
  const snap=pad.read();assert.ok(snap.right&&snap.actionPressed);
  assert.equal(pad.read().actionPressed,false);
  change({keys:DEFAULT_KEYS});
});
test('Safe areas release the mix. A chase accelerates the heartbeat',()=>{
  const safe=tensionMix(99,2,true),hunt=tensionMix(16,1,false);
  assert.equal(safe.duck,1);assert.equal(safe.amount,0);
  assert.ok(hunt.duck<1&&hunt.interval<safe.interval);
  assert.equal(tensionMix(125,0,false).amount,1);
});
test('Ducking never overwrites the music level, including fallback audio',()=>{
  const a=new Soundtrack();a.el={};a.backup={gain:{gain:{}}};a.volume=.75;
  a.duck(.8);assert.equal(a.el.volume,.75*.8);assert.equal(a.backup.gain.gain.value,a.el.volume);
  assert.equal(a.volume,.75);a.duck(1);assert.equal(a.el.volume,.75);
});
function setup(t){
  const listeners=new Map();
  globalThis.document={hidden:false,addEventListener:(k,fn)=>listeners.set(k,fn),removeEventListener:k=>listeners.delete(k)};
  t.after(()=>{delete globalThis.document;change({ambient:60,adaptive:true,captions:true});});
  const active=new Set();
  const param=()=>({setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){}});
  const node=()=>({connect(){},disconnect(){},frequency:param(),Q:{},gain:param(),
    start(){active.add(this);},stop(when){if(!when)active.delete(this);}});
  const ctx={currentTime:0,sampleRate:8000,destination:{},createOscillator:node,createBufferSource:node,createBiquadFilter:node,
    createGain:node,createBuffer:(ch,n)=>({getChannelData:()=>new Float32Array(n)})};
  const music=new Soundtrack(),audio={getAudioContext:()=>ctx,sfxEnabled:true,musicEnabled:true,sfxVolume:1,musicVolume:.5,music};
  const caption={scene:true,setOrigin(){return this;},setDepth(){return this;},setScrollFactor(){return this;},
    setVisible(v){this.visible=v;return this;},setText(v){this.text=v;return this;}};
  const bus=new EventBus(),events=new EventEmitter();
  const scene={add:{text:()=>caption},session:{bus},events,player:{x:183,y:360},currentLevel:2,ghosts:{getChildren:()=>[{x:67}]}};
  const sound=new Soundscape(scene,audio);
  return {sound,caption,bus,events,listeners,active,audio,music};
}
test('Captions work before a gesture and with muted audio. Priority preserves the threat direction',t=>{
  const {sound,caption,bus,active}=setup(t);
  bus.emit('spirit:state',{state:'chase',id:0});bus.emit('horror:cue',{type:'echo'});
  sound.update(20,100,1,false);
  assert.match(caption.text,/kiri/);assert.equal(active.size,0);
  change({captions:false});sound.update(20,100,1,false);assert.equal(caption.visible,false);
  sound.dispose();
});
test('Ambient and musical channels obey their own mute controls',t=>{
  const {sound,music,active,audio}=setup(t);music.gesture=true;
  audio.sfxEnabled=false;change({adaptive:false});sound.update(90,100,1,false);
  assert.equal(active.size,0);assert.equal(music.factor,1);
  change({adaptive:true});sound.update(1300,98,1,false);assert.equal(active.size,2);
  sound.stop();audio.musicEnabled=false;audio.sfxEnabled=true;
  sound.update(100,0,0,true);assert.equal(active.size,1);
  sound.foot(true);assert.equal(active.size,3);
  sound.stop();change({ambient:0});sound.update(120,96,1,false);
  assert.equal(active.size,0);sound.dispose();
});
test('Pause, tab visibility, reset and shutdown release voices and listeners',t=>{
  const {sound,music,active,listeners,events,bus}=setup(t);
  music.gesture=true;
  for(const stop of [()=>events.emit('pause'),()=>bus.emit('world:reset'),()=>{document.hidden=true;listeners.get('visibilitychange')();document.hidden=false;},()=>events.emit('shutdown')]){
    sound.update(500,85,1,false);bus.emit('horror:cue',{type:'mist'});
    assert.ok(active.size>3&&music.factor<1);
    stop();assert.equal(active.size,0);assert.equal(music.factor,1);
  }
  assert.equal(listeners.size,0);assert.equal(events.listenerCount('pause'),0);
  bus.emit('horror:cue',{type:'mist'});assert.equal(active.size,0);
});
