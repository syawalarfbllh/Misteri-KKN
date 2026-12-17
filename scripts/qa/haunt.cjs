const assert=require('node:assert/strict');
module.exports=async({game,s,p,step,shot})=>{
 const render=game.scene.render.bind(game.scene);
 const skip=()=>{game.scene.isProcessing=false};game.scene.render=skip;
 function snap(name){
    if(!process.env.KKN_SHOTS)return;
    s.cameras.main.centerOn(p.x,270);game.scene.render=render;step(1);shot(name);game.scene.render=skip;
 }
 const hunt=s.hunt, [g,b]=s.ghosts.getChildren(),lives=s.playerLives;
 const events=[];
 s.session.bus.on('spirit:state',e=>{if(e.id===0)events.push(e.state);});
 assert.equal(s.quest,null);
 assert.ok(hunt.safe());step(55);
 p.respawn(1620,370);p.controller.facing=-1;step(6);assert.equal(hunt.safe(),false);
 s.fieldHUD.buttons.flash.emit('pointerdown');assert.ok(hunt.light);
 step(19);assert.equal(g.brain.state,'stun');assert.ok(hunt.charge<100);snap('senter');
 hunt.toggleLamp();const before=hunt.charge;step(12);assert.ok(hunt.charge>before);
 assert.ok(hunt.throwLure());assert.equal(hunt.lure.x,1770);assert.equal(hunt.throwLure(),false);
 step(10);assert.equal(b.brain.state,'investigate');snap('umpan');
 for(let i=0;i<260&&g.brain.state!=='warn';i++)step();
 assert.equal(g.brain.state,'warn');assert.equal(s.playerLives,lives);snap('sergap');
 for(let i=0;i<120&&s.playerLives===lives;i++)step();
 assert.equal(s.playerLives,lives-1);
 assert.ok(hunt.director.grace>5000);assert.equal(g.brain.state,'recover');step(100);
 assert.equal(s.playerLives,lives-1);assert.equal(hunt.lure,null);
 for(const state of ['stun','alert','chase','warn','strike','recover'])assert.ok(events.includes(state));
 p.respawn(1226,370);step(480);
 assert.ok(hunt.safe());assert.equal(hunt.director.current,null);assert.equal(s.playerLives,lives-1);
 console.log('PASS real contact, grace, lamp, decoy, safe flag',events.join(' > '));
};
