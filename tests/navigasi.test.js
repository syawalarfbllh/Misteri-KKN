import test from 'node:test';
import assert from 'node:assert/strict';
import {nextStep,remaining,promptFor,movementHint,showTools} from '../src/ui/MovementHUD.js';
import {DEFAULT_KEYS,change,bind,validate} from '../src/ui/Preferences.js';

function field(){
  return {
    currentLevel:1,quest:{memory:{kit:null,heard:false},target:'dimas',targetX:152},
    player:{x:88,body:{blocked:{down:true},bottom:392},controller:{facing:1}},
    geometry:{pits:[]},levelConfig:{exploration:{crossing:0}},
    session:{world:{state:{bridgeOpen:false}}},hunt:{light:false,cooldown:0},
    touchControls:{enabled:false},interaction:{prompt:{visible:false}},
    exploration:{toast:{visible:false}}
  };
}
test.afterEach(()=>change(validate({})));
test('Indikator memberi arah dari posisi pemain, kemudian berubah menjadi tanda lokasi',()=>{
  const q=field().quest;
  assert.deepEqual(nextStep(q,88,800),{title:'Temui Dimas di dekat peti',direction:1,seconds:null});
  assert.equal(nextStep(q,114,800).direction,0);
  assert.equal(nextStep(q,192,800).direction,-1);
  assert.equal(nextStep({...q,target:'rewind',targetX:null},88,800).direction,0);
  assert.equal(nextStep(null,88,800,true).title,'Capai posko di ujung jalur');
  assert.equal(nextStep(null,901,800).direction,-1);
});
test('Hitung mundur hanya muncul pada misi berbatas waktu dan tidak habis terlalu awal',()=>{
  const q={timer:true,memory:{},label:'Cari radio',targetX:2000};
  for(const [ms,time] of [[90000,'1:30'],[60001,'1:01'],[60000,'1:00'],[1,'0:01'],[0,'0:00']]){
    q.memory.remaining=ms;
    assert.equal(remaining(nextStep(q,88,0).seconds),time);
  }
  q.timer=false;
  assert.equal(nextStep(q,88,0).seconds,null);
});
test('Petunjuk aksi menyesuaikan tombol pengguna dan menyembunyikan tombol fisik di HP',()=>{
  assert.equal(bind('action','G'),'');
  for(const value of ['[E / AKSI] Keluar','E / AKSI   Keluar','E   Keluar','AKSI  •  Keluar']){
    assert.deepEqual(promptFor(value,false),{line:'G   Keluar',action:true});
    assert.deepEqual(promptFor(value,true),{line:'AKSI   Keluar',action:true});
  }
  assert.equal(promptFor('S / ▼  Merunduk',true).line,'TUNDUK  Merunduk');
  assert.equal(promptFor('Pintu tersegel',false).action,false);
  change({keys:DEFAULT_KEYS});
  assert.equal(promptFor('E   Keluar',false).line,'E   Keluar');
});
test('Pemula melihat cara berjalan hingga muncul perintah aksi atau pesan lain',()=>{
  const s=field();
  assert.equal(bind('d','V'),'');
  assert.match(movementHint(s),/Tahan V/);
  s.touchControls.enabled=true;
  assert.match(movementHint(s),/▶/);
  s.interaction.prompt.visible=true;assert.equal(movementHint(s),'');
  s.interaction.prompt.visible=false;s.exploration.toast.visible=true;assert.equal(movementHint(s),'');
  s.exploration.toast.visible=false;s.player.x=203;assert.match(movementHint(s),/kiri/);
  s.quest.target='rewind';assert.match(movementHint(s),/Ketuk misi/);
});
test('Peringatan jurang hanya untuk sisi yang didekati dan jembatan yang masih tertutup',()=>{
  const s=field();s.player.x=900;
  s.geometry.pits=[{left:1010,right:1140,leftY:392}];
  assert.match(movementHint(s),/D \+ Spasi/);
  s.player.controller.facing=-1;assert.doesNotMatch(movementHint(s),/patok/);
  s.player.x=1211;assert.match(movementHint(s),/A \+ Spasi/);
  s.session.world.state.bridgeOpen=true;assert.doesNotMatch(movementHint(s),/patok/);
});
test('Alat tampil sesudah mendapat bekal, saat dipakai, saat membuka status dan pada mode latihan',()=>{
  const s=field();assert.equal(showTools(s),false);
  s.quest.memory.kit='echo';assert.equal(showTools(s),true);
  s.quest.memory.kit=null;s.hunt.light=true;assert.equal(showTools(s),true);
  s.hunt.light=false;change({compact:false});assert.equal(showTools(s),true);
  change({compact:true});s.quest=null;assert.equal(showTools(s),true);
});
