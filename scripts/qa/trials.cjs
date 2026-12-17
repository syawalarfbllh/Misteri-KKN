const assert=require('node:assert/strict');
const play=require('./play-trial.cjs');
module.exports=async({game,s,step,shot})=>{
 const sm=game.scene,repo=s.session.repository;
 const render=sm.render.bind(sm),skip=()=>{sm.isProcessing=false;};sm.render=skip;
 function snap(id){
   if(!process.env.KKN_SHOTS)return;
   sm.render=render;step(2);shot(id);sm.render=skip;
 }
 const slot=2;
 repo.write(slot,{level:2,relays:1,trial:{key:'forest',stage:1},checkpoint:4,story:{choice:'guide'}});
 const old=repo.load(slot);
 sm.stop('GameScene');sm.start('TitleScene');step(45);
 const title=sm.getScene('TitleScene');snap('main');
 title.menuEntries.find(r=>r.item.action==='more').label.emit('pointerdown');title.menuEntries.find(e=>e.item.action==='trials').label.emit('pointerdown');step(40);
 const menu=sm.getScene('TrialSelect');assert.ok(sm.isActive('TrialSelect'));snap('cards');
 menu.key({code:'ArrowLeft'});assert.equal(menu.chosen,2);
 for(let i=0;i<3;i++){
   if(i===1)menu.key({code:'Digit2'});else menu.cards[i].panel.emit('pointerdown');
   step(6);
   const a=sm.getScene('TrialScene');assert.equal(a.touch,!!process.env.TOUCH);
   assert.ok(a.tips.height<100&&a.flavor.height<91);
   snap('intro'+i);
   play({game,step,snap,practice:true,fail:i===0});
   assert.equal(menu.chosen,i);
   assert.deepEqual(repo.load(slot),old);
 }
 menu.back.bg.emit('pointerdown');step(6);
 assert.ok(sm.isActive('TitleScene'));
 sm.stop('TitleScene');
 const restart=()=>{
   sm.stop('GameScene');
   sm.start('GameScene',{level:2,mode:'campaign',slot,resume:repo.load(slot)});step(45);
   const {x,y}=s.quest.seals.next;
   s.player.respawn(x-18,y-30);step(40);
   s.player.controls.touch={action:true};step(2);s.player.controls.touch={};step(4);
   assert.ok(sm.isActive('TrialScene'),'return from flag');
   const sc=sm.getScene('TrialScene');assert.equal(sc.model.stage,1);assert.equal(sc.model.key,'forest');
   assert.equal(s.quest.seals.advance('mirror',2),false);assert.equal(s.quest.seals.advance('forest',3),false);
   return sc;
 };
 restart().exit.bg.emit('pointerdown');step(35);
 assert.equal(repo.load(slot).relays,1);
 assert.deepEqual(repo.load(slot).trial,{key:'forest',stage:1});
 restart();play({game,step});
 assert.equal(repo.load(slot).relays,2);assert.equal(repo.load(slot).trial,null);
 console.log('PASS practice isolation, failure, retry, exit, campaign reload, resume & gate');
};
