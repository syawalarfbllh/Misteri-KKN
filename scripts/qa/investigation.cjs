const assert=require('node:assert/strict');
module.exports=async({game,s,step,shot,base})=>{
 const scenes=game.scene,radio=scenes.getScene('RadioScene'),board=scenes.getScene('CaseScene');
 const render=scenes.render.bind(scenes),skip=()=>{scenes.isProcessing=false;};
 scenes.render=skip;
 const picture=id=>{if(!process.env.KKN_SHOTS)return;scenes.render=render;step(2);shot(id);scenes.render=skip;};
 const start=(level,resume)=>{
  for(const sc of scenes.getScenes(false))if(scenes.isActive(sc.sys.settings.key)||scenes.isPaused(sc.sys.settings.key))scenes.stop(sc.sys.settings.key);
  scenes.start('GameScene',{level,mode:'campaign',slot:3,resume});step(36);
 };
 const move=x=>{
  const y=s.levelConfig.grounds.find(r=>r.start<=x&&r.end>=x).y;
  s.player.respawn(x,y-32);s.cameras.main.centerOn(x,270);step(25);
 };
 const tap=(expected)=>{
  s.player.controls.touch={action:true};step(3);s.player.controls.touch={};step(4);
  assert.ok(scenes.isActive('RadioScene'),expected+' should open');
  assert.equal(radio.site,expected);assert.ok(radio.bodyText.height<135);
 };
 const pick=n=>{radio.key({code:'Digit'+n});step(6);};
 const panel=()=>{
   s.fieldHUD.buttons.proof.emit('pointerdown');step(4);
   assert.ok(scenes.isPaused('GameScene'));assert.ok(scenes.isActive('CaseScene'));
   if(s.touchControls.enabled)assert.ok(s.touchControls.pad.hidden);
 };
 const key=code=>{board.key({code});step(4);};
 const verify=()=>{assert.ok(board.detail.y+board.detail.height<347,'Card text height '+board.detail.text+' '+(board.detail.y+board.detail.height));};
 const dismiss=()=>{key('KeyK');assert.ok(scenes.isActive('GameScene'));};
 start(1);move(149);tap('dimas');pick(1);panel();
 const left=s.quest.memory.remaining;
 key('Digit6');verify();key('Tab');key('Tab');step(120);
 assert.equal(s.quest.memory.remaining,left);dismiss();
 start(2);move(149);tap('friend');pick(2);
 assert.ok(s.quest.party[1].missing);assert.ok(s.pack.state.ward);assert.ok(!s.quest.friend.visible);
 panel();key('Tab');picture('lost');dismiss();
 move(s.checkpointFlags[0].x);s.player.controls.touch={action:true};step(5);s.player.controls.touch={};
 const pack=scenes.getScene('PackScene');assert.equal(pack.index,'help');pack.key({code:'Enter'});step(5);
 assert.ok(!s.quest.party[1].missing);assert.equal(s.quest.party[1].trust,1);
 assert.ok(!s.pack.canDeliver());
 move(2265);tap('cabin');pick(1);assert.equal(radio.site,'naya');radio.key({code:'Escape'});step(25);
 tap('naya');pick(1);assert.equal(s.quest.memory.file.naya,'truth');
 s.session.world.collect('pages',0);s.session.world.collect('pages',1);
 assert.ok(s.quest.memory.file.proof.includes(1));
 s.saveProgress();start(2,s.session.repository.load(3));
 assert.equal(s.quest.memory.file.naya,'truth');assert.ok(s.quest.memory.file.proof.includes(1));
 start(3);move(149);tap('friend');pick(1);assert.equal(s.quest.local,'search');
 move(1912);tap('object');pick(2);assert.equal(s.quest.local,'away');
 assert.ok(s.quest.party[2].missing&&s.pack.state.ward);assert.ok(s.quest.memory.file.proof.includes(2));
 s.session.world.state.relays=3;move(12580);tap('gate');pick(3);assert.equal(radio.site,'verdict');
 pick(3);key('Digit2');verify();key('Escape');assert.ok(scenes.isActive('RadioScene'));
 radio.key({code:'Escape'});step(28);assert.equal(s.quest.target,'verdict');assert.ok(!s.quest.permitGoal());
 s.saveProgress();start(3,s.session.repository.load(3));move(12580);tap('verdict');pick(1);
 const call=scenes.getScene('CallScene');assert.ok(scenes.isActive('CallScene'));
 for(const i of [3,4]){call.tiles[i].tile.emit('pointerdown');step(6);}
 assert.equal(s.quest.memory.file.end,'off');assert.ok(s.quest.permitGoal());assert.ok(!s.pack.canDeliver());
 // Restore prepared evidence and test every card, detail and keyboard path.
 const saved=s.session.repository.load(3);saved.story.file={proof:[0,1,2],jobs:['shared','shared','shared']};
 start(3,saved);panel();picture('clues');
 for(const i of [1,2,3,4,5,6]){key('Digit'+i);verify();key('Digit'+i);}
 for(const pair of [[5,1],[2,3],[6,4]]){
  for(const id of pair)key('Digit'+id);
  verify();
 }
 assert.deepEqual(s.quest.memory.file.links,[0,1,2]);
 dismiss();start(3,s.session.repository.load(3));
 assert.deepEqual(s.quest.memory.file.links,[0,1,2]);
 const charge=s.hunt.charge;s.hunt.toggleLamp();step(30);
 assert.ok(charge-s.hunt.charge<2.5&&charge-s.hunt.charge>1.5);
 console.log('PASS timed board, title of each clue, separated friend, delivery rescue, notes, deferred Naya, keep, save/resume, gate locking, links, Dimas power');
};
