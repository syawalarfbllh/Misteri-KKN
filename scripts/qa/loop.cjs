const assert=require('node:assert/strict');
module.exports=async({game,s,step,shot})=>{
 const scene=game.scene;
 const raw=scene.render.bind(scene);
 scene.render=()=>{scene.isProcessing=false};
 scene.stop('GameScene');scene.start('TitleScene');step(45);
 const title=scene.getScene('TitleScene');
 title.menuEntries.find(e=>e.item.action==='start').label.emit('pointerdown');
 step(38);assert.ok(scene.isActive('StoryScene'));
 scene.getScene('StoryScene').skipStory();step(55);
 assert.ok(scene.isActive('InstructionsScene'));
 if(process.env.KKN_SHOTS){scene.render=raw;step(3);shot('briefing');scene.render=()=>{scene.isProcessing=false};}
 scene.getScene('InstructionsScene').startLevel1();step(67);
 assert.ok(scene.isActive('GameScene'));assert.equal(s.quest.target,'dimas');
 const p=s.player,q=s.quest,w=s.session.world.state;
 p.respawn(s.levelConfig.goalX,s.levelConfig.goalY-32);step(10);assert.equal(s.isLevelCompleted,false);
 assert.ok(s.exploration.toast.visible);
 p.respawn(149,360);step(16);p.controls.touch={action:true};step(3);
 const radio=scene.getScene('RadioScene');assert.ok(scene.isActive('RadioScene'));
 radio.key({code:'Digit1'});step(6);assert.equal(q.memory.kit,'light');
 const jamu=s.jamus.getChildren()[0],ghost=s.ghosts.getChildren()[0];
 const score=s.score;
 function clearThreat(){
   s.collectJamu(p,jamu);assert.ok(s.isAuraActive());s.handlePlayerHitGhost(p,ghost);
   assert.ok(!ghost.active&&!jamu.active);assert.equal(s.score,score+100);
 }
 clearThreat();s.activateCheckpoint(s.checkpointFlags[0]);s.session.world.collect('pages',0);
 s.session.world.openBridge();s.exploration.refreshBridge();q.memory.remaining=18;step(5);
 assert.deepEqual(w.checkpoints,[0]);assert.equal(w.checkpoint,null);assert.ok(s.exploration.bridge.body.enable);
 assert.deepEqual(w.pages,[0]);assert.equal(q.memory.loops,1);assert.equal(w.story.kit,'light');
 assert.ok(jamu.active&&ghost.active&&!s.isAuraActive());assert.equal(p.x,88);
 clearThreat();s.saveProgress();const saved=s.session.repository.load(s.session.slot);
 assert.deepEqual(saved.earnedJamus,[0]);assert.deepEqual(saved.earnedGhosts,[0]);
 assert.equal(saved.score,score+100);
 console.log('PASS menu, intro, briefing, locked goal, automatic loop, preserved bridge/flags/notes and no duplicate rewards');
};
