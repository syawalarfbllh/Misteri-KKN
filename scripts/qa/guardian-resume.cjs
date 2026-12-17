// Load from the third chain, clear it via keyboard states, then leave at
// the chase. Recreate GameScene from persisted data and verify final gate.
const assert=require('node:assert/strict');
module.exports=async({game,s,step})=>{
 const sm=game.scene,slot=3,store=s.session.repository;
 sm.render=()=>{sm.isProcessing=false;};
 store.write(slot,{level:3,relays:2,checkpoint:5,trial:{key:'guardian',stage:2},story:{choice:'proof'}},[1,2]);
 const load=()=>{
   sm.stop('GameScene');
   sm.start('GameScene',{level:3,mode:'campaign',slot,resume:store.load(slot)});step(45);
   const {x,y}=s.quest.seals.next;
   assert.ok(s.quest.seals.gates[2].block.body.enable);
   s.player.respawn(x-18,y-30);step(40);
   s.player.controls.keys.action.isDown=true;step(2);
   s.player.controls.keys.action.isDown=false;step(4);
   assert.ok(sm.isActive('TrialScene'));
   const sc=sm.getScene('TrialScene');assert.equal(sc.model.key,'guardian');
   return sc;
 };
 const sc=load(), t=sc.model,p=sc.player;
 assert.equal(t.stage,2);
 const initial=s.playerLives;
 sc.key({code:'Enter'});step(4);
 for(let i=0;i<2000&&t.stage===2;i++){
   const k=p.controls.keys;
   k.s.isDown=t.mode==='warning'&&t.attack==='blade';
   k.space.isDown=t.mode==='warning'&&t.attack==='wave'&&t.left<390;
   let target=p.x;
   if(t.mode==='warning'&&t.attack==='roots')target=t.targetX>480?260:700;
   if(t.mode==='runes')target=[234,480,726][t.runes.indexOf(t.order[t.stepIndex])];
   k.a.isDown=p.x>target+15;k.d.isDown=p.x<target-15;
   k.action.isDown=t.mode==='runes'&&Math.abs(p.x-target)<=15&&!p.controls.previous.action;
   step(1);
 }
 assert.equal(t.hits,0);assert.equal(sc.screen,'escape');
 assert.deepEqual(store.load(slot).trial,{key:'guardian',stage:3});
 sc.key({code:'Escape'});step(35);
 assert.ok(sm.isActive('GameScene'));
 const fresh=load();
 assert.equal(fresh.model.mode,'escape');
 fresh.accept();step(800);assert.equal(fresh.screen,'lost');
 assert.equal(s.playerLives,initial);assert.equal(store.load(slot).relays,2);
 fresh.accept();step(3);assert.equal(fresh.model.stage,3);assert.equal(fresh.model.life,fresh.model.limit);
 fresh.pauseTrial();fresh.exit.bg.emit('pointerdown');step(35);
 load();
 require('./play-trial.cjs')({game,step});
 assert.equal(store.load(slot).trial,null);assert.equal(store.load(slot).relays,3);
 assert.equal(s.quest.seals.gates[2].block.body.enable,false);
 assert.equal(s.quest.seals.advance('guardian',4),false);
 console.log('PASS keyboard states, cleared third chain, persisted chase, loss, retry, pause, exit, reload and one unlock');
};
