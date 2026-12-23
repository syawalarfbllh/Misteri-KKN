// The HUD, journal and map should always resolve to the same story beat.
import assert from 'node:assert/strict';
import {LEVEL_CONFIGS} from '../src/config/levels.js';
import {locations} from '../src/story/Lintasan.js';
import {bearing,planFor,directions} from '../src/ui/Guide.js';

const scene={exploration:{nearLever:()=>false,data:{switch:{x:320,y:392}}}};
const q={level:1,scene,target:'dimas',site:{x:149,y:392},targetX:149,
  memory:{},nearby:()=>null,seals:{active:false}};
const player=(x,y=392)=>({x,body:{bottom:y}});
const get=(x,y=392,touch=false)=>bearing(q,player(x,y),touch);
assert.equal(get(88).dir,1);
assert.equal(get(88).title,'Temui Dimas');
assert.equal(get(208).dir,-1);
assert.equal(get(145,299).above,true);
assert.equal(get(145,299).dir,0);
assert.match(get(145,299).prompt,/Turun/);
q.nearby=()=>q.target;
assert.equal(get(145).near,true);
assert.equal(get(145).dir,0);
assert.match(get(145,392,true).prompt,/Ketuk AKSI/);
assert.match(bearing(q,player(145),false,'G').prompt,/Tekan G/);
q.target='rewind';q.targetX=null;q.site=null;
assert.equal(get(650).dir,0);
assert.match(get(650).prompt,/misi/i);
assert.match(get(650).title,/17\.56/);

for(const level of [1,2,3]){
  q.level=level;
  q.target='bridge';q.targetX=320;scene.levelConfig=LEVEL_CONFIGS[level];
  scene.exploration.nearLever=()=>false;
  assert.equal(get(88).number,[0,6,3,2][level]);
  assert.equal(get(88).title,'Turunkan jembatan');
  assert.equal(get(88).site.x,320);
  scene.exploration.nearLever=()=>true;
  assert.match(get(320).prompt,/tuas/);
  scene.exploration.motion=true;
  assert.match(get(320).prompt,/Tunggu/);
  scene.exploration.motion=false;
  q.target=level===3?'gate':'goal';
  for(const done of [1,2]){
    const tripId=2*(level-1)+done-1,trek=locations[tripId];
    q.seals={active:true,done,tripId,trek,next:{x:320,y:392},near:()=>false};
    const r=get(120);
    assert.equal(r.title,planFor(q).rows[r.index]);
    assert.ok(r.title.includes(trek[0])&&r.reason.includes(trek[1]));
    assert.ok(r.zone&&!r.reason.includes('undefined'));
    assert.equal(r.dir,1);
    assert.match(directions(q,'AKSI',''),/AKSI di pilar/);
    q.seals.near=()=>true;
    assert.equal(get(320).near,true);
    assert.match(get(320).prompt,/pilar/);
  }
  q.seals={active:false};
}
console.log('Navigasi lulus untuk arah, tinggi, interaksi, putar waktu, 3 jembatan dan 6 lokasi.');
