import assert from 'node:assert/strict';
import {QualityMonitor,validate} from '../src/ui/Preferences.js';
import {trimDrawList} from '../src/world/WorldGeometry.js';

// An existing v0.17.0 save has no quality setting.
assert.equal(validate({ambient:45}).quality,'auto');
assert.equal(validate({quality:'full'}).quality,'full');
assert.equal(validate({quality:true}).quality,'auto');
const monitor=new QualityMonitor();
for(let i=0;i<144;i++)assert.equal(monitor.sample(1000/60),false);
monitor.reset();
for(let i=0;i<49;i++)assert.equal(monitor.sample(34),false);
assert.equal(monitor.sample(1500),false);
for(let i=0;i<60;i++)assert.equal(monitor.sample(34),false);
assert.equal([1,2,3,4,5].some(()=>monitor.sample(34)),true);
for(let i=0;i<100;i++)assert.equal(monitor.sample(1000/60),false);

const cam={worldView:{x:0,right:960}};
let stop;
const original=(list,c)=>list.filter(o=>o.willRender(c));
const scene={cameras:{main:cam,getVisibleChildren:original},events:{once(k,cb){assert.equal(k,'shutdown');stop=cb;}}};
const item=(x,attrs={})=>({type:'Image',x,width:100,scaleX:1,displayOriginX:50,scrollFactorX:1,willRender:()=>true,...attrs});
const ground=item(0,{width:1000,displayOriginX:0});
const border=item(991),scaled=item(1090,{scaleX:3}),far=item(2400,{body:{enable:true}});
const bridge=item(0,{type:'Graphics',drawRange:[2180,2870]});
const hud=item(2450,{scrollFactorX:0}),background=item(0,{scrollFactorX:.08});
const list=[ground,border,scaled,far,bridge,hud,background,item(160,{willRender:()=>false})];
const visible=()=>scene.cameras.getVisibleChildren(list,cam);
trimDrawList(scene);
assert.deepEqual(visible(),[ground,border,scaled,hud,background]);
assert.equal(far.body.enable,true);
cam.worldView={x:2140,right:3100};
assert.deepEqual(visible(),[far,bridge,hud,background]);
cam.worldView={x:0,right:960};
assert.ok(visible().includes(ground));
stop();assert.equal(scene.cameras.getVisibleChildren,original);
console.log('Lulus. Kualitas otomatis, jeda, objek di tepi layar, jembatan, HUD dan perpindahan kamera.');
