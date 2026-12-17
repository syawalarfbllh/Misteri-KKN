const assert=require('node:assert/strict');
module.exports=async({game,s,step,shot})=>{
 const id=s.currentLevel,slot=2;
 function reload(resume){
   game.scene.stop('GameScene');
   game.scene.start('GameScene',{level:id,slot,mode:'campaign',resume});
   step(40);
 }
 reload();
 const p=s.player,e=s.exploration,flags=s.levelConfig.checkpoints;
 const place=(x,y)=>{
   s.interaction.clear();p.respawn(x,y-32);s.cameras.main.centerOn(x,270);step(14);
 };
 const action=()=>{p.controls.touch={action:true};step(2);p.controls.touch={};step(5)};
 const br=e.bridge.body,t=e.data.switch;
 place(t.x,t.y);action();assert.equal(br.enable,false);assert.equal(e.deck.visible,false);
 place(br.left-22,br.top);p.controls.touch={right:true};step(29);
 assert.ok(p.body.bottom>br.top+30,'must fall into open gap');
 p.controls.touch={};step(150);assert.equal(s.deathCount,1);assert.equal(p.isDead,false);
 for(const row of e.data.pages.slice(0,2))place(row.x,row.y+30);
 place(t.x,t.y);action();assert.ok(br.enable&&e.deck.visible);
 place(br.left-22,br.top);p.controls.touch={right:true};
 for(let i=0;i<60&&p.x<br.right+12;i++){
   step();assert.ok(Math.abs(p.body.bottom-br.top)<.1,'bridge must support player');
 }
 assert.ok(p.x>br.right);p.controls.touch={};
 assert.equal(e.travel(2),false);
 for(const f of flags.slice(0,2))place(f.x,f.y);
 assert.ok(e.canTravel(0));
 e.openMap();step(3);const pos=p.x;step(20);assert.equal(p.x,pos);
 assert.ok(game.scene.isPaused('GameScene'));
 const map=game.scene.getScene('RouteMap');
 map.travel(2);step(2);assert.ok(game.scene.isActive('RouteMap'));
 map.travel(0);step(15);assert.ok(game.scene.isActive('GameScene'));
 assert.equal(p.x,flags[0].x);assert.ok(e.solve());
 const saved=s.session.repository.load(slot);assert.deepEqual(saved.pages,[0,1]);
 reload(saved);
 const restored=s.exploration;
 assert.ok(restored.bridge.body.enable&&restored.deck.visible&&restored.world.state.secret);
 assert.deepEqual(restored.pages.map(a=>a.visible),[false,false,true]);
 assert.equal(s.player.x,flags[0].x);assert.equal(s.score,saved.score);
 assert.ok(s.checkpointFlags[1].active);
 s.resetLevelProgress();step(8);
 assert.equal(restored.bridge.body.enable,false);assert.equal(restored.deck.visible,false);
 assert.equal(restored.world.state.secret,false);assert.ok(restored.pages.every(a=>a.visible));
 assert.ok(s.lastCheckpoint===null,'checkpoint not reset');
 console.log('PASS',id,'fall, bridge, travel, pause, resume, reset');
}
