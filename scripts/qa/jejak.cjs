const assert=require('node:assert/strict');
module.exports=async({game,s,step,shot,base})=>{
 const {storage}=await import(base+'src/core/Storage.js');
 const J=await import(base+'src/story/Journey.js');
 const {recordEnding}=await import(base+'src/story/Archive.js');
 const {slotKey,saveRepository}=await import(base+'src/systems/SaveRepository.js');
 const {WorldState}=await import(base+'src/core/WorldState.js');
 const scenes=game.scene,render=scenes.render.bind(scenes),skip=()=>{scenes.isProcessing=false;};
 scenes.render=skip;
 const snap=id=>{if(!process.env.KKN_SHOTS)return;scenes.render=render;step(2);shot(id);scenes.render=skip;};
 const active=k=>assert.ok(scenes.isActive(k),k+' inactive');
 const run=(key,data={})=>{
   for(const scene of scenes.getScenes(false))if(scenes.isActive(scene.sys.settings.key)||scenes.isPaused(scene.sys.settings.key))scenes.stop(scene.sys.settings.key);
   scenes.start(key,data);step(20);active(key);return scenes.getScene(key);
 };
 const archive=()=>{
   const title=run('TitleScene');
   title.menuEntries.find(r=>r.item.action==='more').label.emit('pointerdown');title.menuEntries.find(r=>r.item.action==='archive').label.emit('pointerdown');step(6);active('ArchiveScene');
   assert.ok(scenes.isPaused('TitleScene'));return scenes.getScene('ArchiveScene');
 };
 const menu=archive();
 menu.goto(2);assert.equal(menu.rows.length,0);menu.goto(3);assert.equal(menu.rows.length,0);
 menu.close();step(8);active('TitleScene');
 const start={level:3,relays:3,lives:3,story:{rescued:true,kit:'echo',choice:'proof',file:{proof:[0,1,2],links:[0,1,2],naya:'truth'}}};
 for(const id of [1,2,3]){
   saveRepository.write(id,{level:id,score:99*id,lives:3},[]);
   const session={mode:'campaign',world:new WorldState({level:id,score:100*id,story:{kit:id===1?null:'echo'}}),slot:id};
   J.rememberStart(session,false);
   session.world=new WorldState({...start,level:id,story:{...start.story,warned:true,loops:1,heard:true,file:{...start.story.file,end:'off'}}});
   J.finishChapter(session);
 }
 const slots=()=>[1,2,3].map(i=>storage.getItem(slotKey(i)));
 const prior=slots();
 recordEnding('rope');J.award(['kaca','titip']);J.bookmark(start);
 const a=archive();snap('akhir');a.rows[0].fn();snap('detail');a.close();
 a.goto(1);snap('lencana');a.goto(3);snap('perjalanan');a.goto(2);snap('bab');
 assert.equal(a.rows.length,4);
 const enter=()=>{a.handle({code:'ArrowRight'});a.handle({code:'Enter'});step(48);active('GameScene');};
 a.rows[3].fn();snap('konfirmasi');a.close();assert.equal(a.pending,null);
 a.rows[3].fn();enter();
 assert.equal(s.session.variant,'gate');assert.match(s.exploration.modeLabel,/Gerbang/);assert.equal(s.quest.target,'verdict');
 assert.ok(Math.abs(s.player.x-12580)<46);snap('gerbang');
 s.player.controls.touch={action:true};step(3);s.player.controls.touch={};step(6);active('RadioScene');
 const radio=scenes.getScene('RadioScene');
 radio.pick(2);step(6);active('CallScene');snap('radio');
 const call=scenes.getScene('CallScene');
 call.send(0);call.send(0);step(8);snap('bantuan');
 call.key({code:'Escape'});step(5);active('RadioScene');assert.equal(s.quest.memory.file.end,null);
 radio.pick(2);step(6);
 for(const i of [4,3,0,1,2]){call.tiles[i].tile.emit('pointerdown');step(4);}
 active('GameScene');assert.equal(s.quest.target,'goal');assert.deepEqual(slots(),prior);
 const b=archive();b.goto(2);b.rows[1].fn();enter();
 assert.equal(s.currentLevel,2);assert.equal(s.session.variant,'replay');assert.equal(s.session.world.state.story.kit,'echo');
 assert.equal(s.session.world.state.score,200);s.saveProgress();assert.deepEqual(slots(),prior);
 const c=archive();c.goto(3);c.rows[0].fn();enter();
 assert.equal(s.currentLevel,1);assert.equal(s.session.variant,'plus');assert.equal(s.pack.state.ward,true);
 s.saveProgress();snap('plus');assert.deepEqual(slots(),prior);
 assert.equal(J.sideRepository('replay').load().level,2);assert.equal(J.sideRepository('plus').load().level,1);
 console.log('PASS locked tabs, chapter snapshots, gate respawn, radio, cancel, plus supplies, independent saves');
};
