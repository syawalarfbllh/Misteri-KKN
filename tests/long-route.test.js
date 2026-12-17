import test from 'node:test';
import assert from 'node:assert/strict';
import {SealPuzzle} from '../src/story/Seals.js';
import {LEVEL_CONFIGS} from '../src/config/levels.js';
import {WORLD_BOUNDS} from '../src/core/GameRules.js';
import {fitSnapshot,WorldState} from '../src/core/WorldState.js';
import {SafeStorage} from '../src/core/Storage.js';
import {SaveRepository} from '../src/systems/SaveRepository.js';
import {groundAt,zoneIndex} from '../src/world/Geometry.js';
import {PLACES} from '../src/story/Signal.js';

for(let level=1;level<=3;level++){
  const cfg=LEVEL_CONFIGS[level];
  test('L'+level+' — three seal platforms have room to stop, solve and jump',()=>{
    assert.equal(WORLD_BOUNDS.width,12960);
    assert.equal(cfg.goalX-cfg.spawnPoint.x,12682);
    assert.equal(cfg.exploration.relays.length,3);assert.equal(cfg.checkpoints.length,6);
    for(const [index,point] of cfg.exploration.relays.entries()){
      const {x,y}=point,cp=cfg.checkpoints[index+3];
      assert.equal(zoneIndex(cfg,x),index+3);
      assert.ok(x-cp.x>100&&x-cp.x<240);
      for(const px of [cp.x-35,x,x+185])assert.equal(groundAt(cfg,px).y,y);
      for(const ghost of cfg.ghosts)assert.ok(Math.abs(ghost.x-x)>250);
    }
    if(level===3){
      assert.ok(PLACES.gate.x>cfg.chasms.at(-1).right+42&&PLACES.gate.x<cfg.goalX-145);
      assert.equal(PLACES.gate.x,PLACES.verdict.x);
    }
  });
  test('L'+level+' — save at each new flag and restore, without carrying the seals into a reset',()=>{
    const storage=new SafeStorage(()=>{throw new Error('isolated')});
    const repo=new SaveRepository(storage);
    for(const checkpoint of [3,4,5]){
      repo.write(1,{level,zones:[0,1,2,3,4,5],checkpoint,relays:checkpoint-2});
      const state=fitSnapshot(repo.load(1),cfg);
      assert.equal(state.checkpoint,checkpoint);assert.equal(state.relays,checkpoint-2);
      assert.deepEqual(state.zones,[0,1,2,3,4,5]);
      const world=new WorldState(state);world.reset(3);
      assert.equal(world.state.relays,0);
    }
  });
  for(let index=0;index<3;index++){
    test('Seal '+level+'.'+(index+1)+' — hints terminate, reset is deterministic and invalid input is harmless',()=>{
      const p=new SealPuzzle(level,index),start=[...p.cells];
      for(const key of [-2,3.5,null,p.count])assert.equal(p.press(key),'ignore');
      assert.equal(p.moves,0);assert.ok(!p.won);
      if(level===2){
        p.press(p.hint());assert.equal(p.progress,1);
        assert.equal(p.press((p.hint()+1)%p.count),'retry');assert.equal(p.progress,0);
      }
      for(let j=0;!p.won&&j<20;j++)p.press(p.hint());
      assert.ok(p.won);assert.equal(p.hint(),-1);assert.equal(p.press(0),'ignore');
      p.reset();assert.deepEqual(p.cells,start);assert.equal(p.moves,0);
    });
  }
}
test('All reachable temple configurations admit a hint to completion',()=>{
  for(const index of [0,1,2]){
    const p=new SealPuzzle(3,index);
    for(let k=0;k<(1<<p.count);k++){
      p.reset();
      for(let j=0;j<p.count;j++)if(k&(1<<j))p.press(j);
      for(let i=0;i<p.count&&!p.won;i++)p.press(p.hint());
      assert.ok(p.won);
    }
  }
});
test('Schema 6 imports once into 8, preserving the old bytes even on delete',()=>{
  const storage=new SafeStorage(()=>{throw new Error('isolated')});
  const repo=new SaveRepository(storage);
  const old=JSON.stringify({schema:6,level:2,location:{visited:['rumah-tua'],flags:['rumah-tua'],spawn:'rumah-tua'},
    story:{kit:'echo',choice:'proof'},pages:[0,1],score:801,completed:[1],savedAt:1001});
  storage.setItem('kkn_save_slot_v6_2',old);
  const read=repo.load(2);
  assert.equal(read.schema,8);assert.equal(read.savedAt,1001);assert.equal(read.score,801);
  assert.equal(read.checkpoint,1);assert.equal(read.relays,0);assert.deepEqual(read.pages,[0,1]);
  assert.equal(read.story.choice,'proof');
  repo.clear(2);assert.equal(repo.load(2),null);assert.equal(storage.getItem('kkn_save_slot_v6_2'),old);
  storage.setItem('kkn_imported_v6_1','1');
  storage.writeJSON('kkn_save_slot_v5_1',{level:1,schema:5});assert.equal(repo.load(1),null);
});
