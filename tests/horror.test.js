import test from 'node:test';
import assert from 'node:assert/strict';
import {blocked,sense} from '../src/horror/Perception.js';
import {SpiritBrain,ROSTER} from '../src/horror/SpiritBrain.js';
import {HorrorDirector} from '../src/horror/HorrorDirector.js';
import {EventBus} from '../src/core/EventBus.js';
import {LEVEL_CONFIGS} from '../src/config/levels.js';

const enemy={x:0,y:0,kind:'kunti',facing:1};
const hero={x:120,y:0,noise:0,facing:-1};
const world={solids:[],sensitivity:1,allowPursuit:true};
const box={left:30,top:-10,right:45,bottom:10};
const brain=(kind='kunti',bus)=>new SpiritBrain({id:0,kind,home:0,min:-160,max:160,patrol:80,speed:35},bus);
const advance=(b,n,target={},env={})=>{
  for(let i=0;i<n;i++)b.step(20,enemy,{...hero,...target},{...world,...env});
};
test('Vision clips horizontal, reversed and vertical rays, not tangents or objects behind the target',()=>{
  assert.ok(blocked(enemy,hero,[box]));assert.ok(blocked(hero,enemy,[box]));
  assert.ok(blocked({x:38,y:-18},{x:38,y:12},[box]));
  assert.equal(blocked({x:0,y:-10},{x:120,y:-10},[box]),false);
  assert.equal(blocked(enemy,{x:24,y:0},[box]),false);
});
test('The light shines from the player toward the spirit and cannot pass solid cover',()=>{
  for(const x of [-130,130]){
    const target={...hero,x,light:true,facing:-Math.sign(x)};
    assert.ok(sense(enemy,target,world).illuminated);
    assert.equal(sense(enemy,{...target,facing:-target.facing},world).illuminated,false);
  }
  assert.equal(sense(enemy,{...hero,light:true},{...world,solids:[box]}).illuminated,false);
});
test('Mist, crouching, distance and sensitivity affect vision',()=>{
  const h={...hero,x:190};
  assert.ok(sense(enemy,h,world).sees);
  assert.equal(sense(enemy,h,{...world,mist:true}).sees,false);
  assert.equal(sense(enemy,{...h,crouched:true},world).sees,false);
  assert.equal(sense(enemy,h,{...world,sensitivity:.82}).sees,false);
  assert.ok(sense(enemy,{...h,x:232},{...world,sensitivity:1.14}).sees);
  assert.equal(sense(enemy,{...hero,x:-120},world).sees,false);
});
test('Hidden, safe and dead characters are absent even at point-blank range',()=>{
  for(const flag of ['safe','dead','hidden']){
    const o=sense({...enemy,kind:'bayangan'},{...hero,x:8,noise:1,light:true,[flag]:true},world);
    assert.ok(!o.sees&&!o.hears&&!o.looks&&!o.illuminated);
  }
});
test('Pocong hears movement further away than Kuntilanak, not crouched footsteps',()=>{
  const p={...enemy,kind:'pocong'};
  assert.ok(sense(p,{...hero,noise:.4},world).hears);
  assert.equal(sense(enemy,{...hero,noise:.4},world).hears,false);
  assert.equal(sense(p,{...hero,x:43,noise:.12},world).hears,false);
  const b=brain('pocong');advance(b,20,{light:true});assert.equal(b.state,'patrol');
  advance(b,20,{noise:.4});assert.equal(b.state,'chase');
});
test('Bayangan freezes when watched, resumes after turning and ignores a gaze behind cover',()=>{
  const b=brain('bayangan');advance(b,25);assert.equal(b.state,'watched');assert.equal(b.vx,0);
  advance(b,20,{facing:1});assert.equal(b.state,'chase');
  advance(b,1);assert.equal(b.state,'watched');
  advance(b,1,{},{solids:[box]});assert.notEqual(b.state,'watched');
});
test('A glimpse does not stun. Sustained light gives temporary relief with immunity',()=>{
  const b=brain();advance(b,12,{light:true});assert.notEqual(b.state,'stun');
  advance(b,1,{light:true});assert.equal(b.state,'stun');assert.equal(b.vx,0);
  advance(b,90,{light:true});assert.notEqual(b.state,'stun');assert.ok(b.immune>0);
});
test('Alert waits for pursuit budget before chase and remembers the last known position',()=>{
  const b=brain();advance(b,44,{},{allowPursuit:false});assert.equal(b.state,'alert');
  advance(b,1);assert.equal(b.state,'chase');
  advance(b,10,{hidden:true,x:-75});assert.equal(b.lastX,120);assert.ok(b.vx>0);
  advance(b,44,{hidden:true});assert.equal(b.state,'search');
  advance(b,80,{hidden:true});assert.equal(b.state,'patrol');
});
test('A telegraphed strike has a finite active window followed by recovery',()=>{
  const bus=new EventBus(),states=[];bus.on('spirit:state',e=>states.push(e.state));
  const b=brain('kunti',bus),target={x:40};
  advance(b,8,target);assert.equal(b.state,'warn');
  advance(b,20,target);assert.equal(b.state,'warn');assert.equal(b.vx,0);
  advance(b,1,target);assert.equal(b.state,'strike');
  advance(b,12,target);assert.equal(b.state,'recover');
  assert.deepEqual(states,['alert','chase','warn','strike','recover']);
});
test('A head-on approach gives earlier warning. Escaping behind cover prevents the strike',()=>{
  const b=brain();advance(b,20,{x:90,vx:-210});assert.equal(b.state,'warn');
  advance(b,1,{x:90},{solids:[box]});assert.equal(b.state,'search');
});
test('A decoy lures a listener once and clamps the destination to its home territory',()=>{
  const b=brain('pocong'),lure={id:1,x:-310,y:0};
  advance(b,1,{noise:1},{lure});assert.equal(b.state,'investigate');assert.equal(b.lastX,-160);
  assert.ok(b.vx<0);advance(b,120,{noise:1},{lure});assert.equal(b.lured,0);
  advance(b,1,{noise:1},{lure:{...lure,id:2}});assert.ok(b.lured>0);
});
test('Director starts with a warning, alternates cues and enforces cooldown',()=>{
  const bus=new EventBus(),d=new HorrorDirector(bus),cues=[];
  bus.on('horror:cue',e=>cues.push(e));
  const run=(frames,more={})=>{for(let i=0;i<frames;i++)d.step(50,{level:1,near:true,noise:.4,pursuers:0,...more});};
  run(129);assert.equal(d.current,null);run(1);assert.equal(d.current,'warning');
  run(23);assert.equal(d.current,'mist');run(69);assert.equal(d.current,null);
  run(203);assert.equal(cues.length,1);run(1);assert.equal(d.current,'warning');
  assert.deepEqual(cues.map(c=>c.type),['mist','echo']);assert.equal(cues[1].at-cues[0].at,14800);
});
test('No cues during pursuit or protection. Director respects hits, flags and disposal',()=>{
  const bus=new EventBus(),d=new HorrorDirector(bus);
  const tick=(more={})=>d.step(50,{level:2,near:true,noise:1,pursuers:0,...more});
  for(let i=0;i<140;i++)tick({pursuers:1});assert.equal(d.current,null);assert.equal(d.pressure,100);
  tick({protectedZone:true});assert.equal(d.current,null);tick();assert.equal(d.current,'warning');
  bus.emit('player:hit');assert.equal(d.grace,5500);assert.equal(d.current,null);
  bus.emit('world:reset');assert.equal(d.elapsed,0);assert.equal(d.pressure,0);
  bus.emit('world:checkpoint');assert.equal(d.grace,2100);
  d.dispose();bus.emit('player:hit');assert.equal(d.grace,2100);
});
test('The roster covers all encounters and every spawn is inside a floor',()=>{
  for(const id of [1,2,3]){
    const level=LEVEL_CONFIGS[id];assert.equal(ROSTER[id].length,level.ghosts.length);
    for(const g of level.ghosts)assert.ok(level.grounds.some(a=>g.x>a.start&&g.x<a.end));
  }
});
