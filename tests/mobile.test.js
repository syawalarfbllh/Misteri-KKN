import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fullscreenController, isTouch, mountShell} from '../src/ui/MobileShell.js';
import {Presses,TouchControls} from '../src/ui/TouchControls.js';

test('two active thumbs and two owners on a single direction',()=>{
  const input={touch:{},tapped:new Set(),clear(){this.touch={};this.tapped.clear()}};
  const presses=new Presses(input,()=>{});
  presses.set(2,'right');presses.set(7,'right');presses.set(5,'space');presses.set(2);
  assert.ok(input.touch.right&&input.touch.space);
  presses.set(5,'down');assert.ok(!input.touch.space&&input.touch.down&&input.touch.right);
  presses.set(5);assert.ok(input.touch.right);assert.ok(input.tapped.has('space'));
  presses.clear();assert.equal(presses.held.size,0);assert.deepEqual(input.touch,{});
});
test('fullscreen enter, orientation lock, system exit and manual exit',async()=>{
  const doc={documentElement:{async requestFullscreen(){doc.fullscreenElement=this}},async exitFullscreen(){doc.fullscreenElement=null}};
  let mode,orientation;
  const control=fullscreenController(doc,{lock:v=>{orientation=v},unlock:()=>{orientation=null}},m=>mode=m);
  await control.toggle();assert.equal(mode,'native');assert.equal(orientation,'landscape');
  doc.fullscreenElement=null;control.sync();assert.equal(orientation,null);assert.equal(mode,'normal');
  await control.toggle();await control.toggle();assert.equal(mode,'normal');assert.equal(doc.fullscreenElement,null);
});
test('unsupported and denied fullscreen enter focus and offer a way back',async()=>{
  for(const root of [{},{requestFullscreen:()=>Promise.reject(new Error('blocked'))}]){
    let mode;
    const control=fullscreenController({documentElement:root},null,m=>mode=m);
    await control.toggle();assert.equal(mode,'focus');await control.toggle();assert.equal(mode,'normal');
  }
});
test('WebKit fullscreen works even if orientation lock fails',async()=>{
  const doc={documentElement:{webkitRequestFullscreen(){doc.webkitFullscreenElement=this}},webkitExitFullscreen(){doc.webkitFullscreenElement=null}};
  let mode;const control=fullscreenController(doc,{async lock(){throw Error('no lock')}},m=>mode=m);
  await control.toggle();assert.equal(mode,'native');await control.toggle();assert.equal(mode,'normal');
});
test('double tap cannot issue two pending fullscreen requests',async()=>{
  let n=0;const root={async requestFullscreen(){n++;}};
  const control=fullscreenController({documentElement:root},null,()=>{});
  await Promise.all([control.toggle(),control.toggle()]);assert.equal(n,1);
});
test('preview and development entry points contain the same controls and assets',()=>{
  const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
  const a=read('play.html'),b=read('index.html');
  assert.equal(a.split('<script')[0],b.split('<script')[0]);
  assert.match(a,/id="expand"/);assert.match(a,/mobile.css/);assert.match(a,/game.webmanifest/);
  assert.equal(JSON.parse(read('src/game.webmanifest')).display,'standalone');
  assert.match(read('src/ui/mobile.css'),/safe-area-inset/);
});

class Element extends EventTarget{
  constructor(){super();this.children=[];this.attrs={};this.style={};this.classList={toggle(){}}}
  setAttribute(k,v){this.attrs[k]=v}
  getAttribute(k){return this.attrs[k]}
  appendChild(el){el.parent=this;this.children.push(el)}
  contains(el){return el===this||this.children.some(c=>c.contains(el))}
  remove(){this.parent.children=this.parent.children.filter(c=>c!==this)}
  querySelector(){return this.children[0]}
  getBoundingClientRect(){return {width:700,height:394,left:50,top:0}}
  blur(){}
}
function fire(target,type,id,object){
  const event=new Event(type,{cancelable:true});
  Object.defineProperty(event,'pointerId',{value:id});
  if(object)Object.defineProperty(event,'target',{value:object});
  target.dispatchEvent(event);
}
function fakePage(t){
  const nodes={screen:new Element(),expand:new Element(),'screen-note':new Element()};
  nodes.expand.appendChild(new Element());
  globalThis.document=Object.assign(new Element(),{documentElement:new Element(),createElement:()=>new Element(),
    getElementById:id=>nodes[id]});
  globalThis.window=Object.assign(new Element(),{location:{search:'?touch=1'},matchMedia:()=>({matches:true})});
  globalThis.requestAnimationFrame=fn=>{fn();return 0};
  globalThis.cancelAnimationFrame=()=>{};
  t.after(()=>{for(const key of ['document','window','requestAnimationFrame','cancelAnimationFrame'])delete globalThis[key]});
  return nodes;
}
test('pointer down, slide, cancellation, hidden tab and shutdown route through the touch pad',t=>{
  const nodes=fakePage(t);let close;
  const input={touch:{},tapped:new Set(),clear(){this.touch={};this.tapped.clear()}};
  const ui=new TouchControls({events:{once:(_,fn)=>{close=fn}}},input);
  const pad=ui.pad,buttons=pad.children.flatMap(c=>c.children);
  assert.equal(buttons.length,8);
  fire(pad,'pointerdown',1,buttons[3]);fire(pad,'pointerdown',7,buttons[7]);
  assert.ok(input.touch.right&&input.touch.space);
  document.elementFromPoint=()=>buttons[4];
  fire(pad,'pointermove',7);assert.ok(input.touch.down&&!input.touch.space);
  fire(window,'pointercancel',1);assert.ok(!input.touch.right);
  fire(document,'visibilitychange');assert.deepEqual(input.touch,{});
  close();assert.equal(nodes.screen.children.length,0);
  window.location.search='?touch=0';assert.ok(!isTouch());
});
test('shell places full screen in the HUD, hides it on the map and pauses on backgrounding',async t=>{
  const nodes=fakePage(t);
  let scene='TitleScene',update,close,paused=false;
  const game={canvas:new Element(),scale:{canvas:true,refresh(){}},
    scene:{getScenes:()=>[{sys:{settings:{key:scene}}}],isActive:key=>key===scene,getScene:()=>({openPauseMenu:()=>{paused=true}})},
    events:{on:(_,fn)=>{update=fn},once:(_,fn)=>{close=fn},off(){}}};
  mountShell(game);update();assert.equal(nodes.expand.hidden,false);
  scene='GameScene';update();assert.equal(nodes.expand.style.width,'47px');
  const left=parseFloat(nodes.expand.style.left);
  assert.ok(left>874/960*700&&left+47<=700,'fullscreen must clear the pause button');
  document.hidden=true;fire(document,'visibilitychange');assert.ok(paused);
  fire(nodes.expand,'click');await Promise.resolve();assert.equal(nodes.expand.attrs['aria-pressed'],'true');
  scene='RouteMap';update();assert.ok(nodes.expand.hidden);
  close();
});
