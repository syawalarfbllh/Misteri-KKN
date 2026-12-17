const assert=require('node:assert/strict');
const play=require('./play-trial.cjs');
module.exports=async({game,s,p,step,shot,base})=>{
 const sm=game.scene, render=sm.render.bind(sm), skip=()=>{sm.isProcessing=false;};
 sm.render=skip;
 const {default:d}=await import(base+'src/utils/DifficultyManager.js');
 const a=s.hunt.apparitions;
 const mock={current:'echo',event:{start:0,end:5300},elapsed:2100,grace:0};
 for(let i=0;i<36;i++){
   p.setX(i*8);p.visual.setX(p.x);
   a.update(50,mock,false,0,false);
 }
 assert.equal(a.ghosts[0].visible,true);
 assert.equal(a.ghosts[0].x,112);
 const alpha=a.ghosts[0].alpha;
 a.update(10,mock,false,0,true);
 assert.ok(a.ghosts[0].alpha<alpha);
 a.update(10,mock,false,1,false);
 assert.ok(a.ghosts.every(g=>!g.visible));
 a.update(10,mock,true,0,false);
 assert.equal(a.trace.history.length,0);
 a.update(10,{...mock,current:'mist'},false,0,false);
 assert.ok(a.fog.commandBuffer.length>0);
 a.reset();assert.equal(a.fog.commandBuffer.length,0);
 console.log('PASS delayed animated echo, flashlight, pause on pursuit, safe zone and fog reset');
 sm.stop('GameScene');sm.start('TrialSelect');step(10);
 const menu=sm.getScene('TrialSelect');
 for(const difficulty of ['easy','hard']){
   d.set(difficulty);
   for(let i=0;i<3;i++){
     menu.launch(i);step(4);
     assert.equal(sm.getScene('TrialScene').model.life,difficulty==='easy'?5:2);
     play({game,step,practice:true});
   }
   console.log('PASS',difficulty,'all encounters using virtual buttons');
 }
};
