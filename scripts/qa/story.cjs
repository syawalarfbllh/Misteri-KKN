const assert=require('node:assert/strict');
module.exports=async({game,s,step,shot,base})=>{
 const {cleanStory}=await import(base+'src/story/Signal.js');
 const {readArchive}=await import(base+'src/story/Archive.js');
 const scenes=game.scene;
 const render=scenes.render.bind(scenes),skip=()=>{scenes.isProcessing=false;};scenes.render=skip;
 const snap=id=>{if(!process.env.KKN_SHOTS)return;scenes.render=render;step(2);shot(id);scenes.render=skip;};
 const go=(scene,data={})=>{
   for(const sc of scenes.getScenes(true))scenes.stop(sc.sys.settings.key);
   scenes.start(scene,data);step(6);return scenes.getScene(scene);
 };
 function inspect(scene,i,id){
   scene.displaySlide(i);scene.handleAdvance();step(4);
   snap(id);
   assert.ok(scene.narrativeText.y+scene.narrativeText.height<scene.promptHint.y-6,'overlap '+id+' '+scene.narrativeText.height);
 }
 const intro=go('StoryScene');
 for(let i=0;i<3;i++)inspect(intro,i,'intro'+i);
 const configs=[['home','off',null],['empty','off',null,['away','away','away']],['alone','bait','quiet'],['rope','bait','truth'],['together','names','truth']];
 for(const [id,end,naya,jobs] of configs){
   const story=cleanStory({heard:true,kit:'light',loops:1,warned:true,choice:'guide',rescued:true,file:{end,naya,jobs,proof:[0,1,2],links:[0,1,2]}},3);
   const ending=go('EndingScene',{mode:'campaign',story,helped:jobs?[]:[1,2,3]});
   assert.equal(ending.outcome,id);
   inspect(ending,0,id+'-1');inspect(ending,1,id+'-2');inspect(ending,2,id+'-3');assert.equal(ending.slides.length,4);
 }
 assert.equal(readArchive().length,5);
 const title=go('TitleScene');title.menuEntries.find(r=>r.item.action==='more').label.emit('pointerdown');title.menuEntries.find(r=>r.item.action==='archive').label.emit('pointerdown');step(5);
 assert.ok(scenes.isPaused('TitleScene'));snap('archive');
 scenes.getScene('ArchiveScene').btn.emit('pointerdown');step(5);assert.ok(scenes.isActive('TitleScene'));
 title.back();title.menuEntries.find(r=>r.item.action==='settings').label.emit('pointerdown');title.menuEntries.find(row=>row.item.action==='audio').label.emit('pointerdown');step(5);
 const options=scenes.getScene('AudioSettingsScene');assert.ok(scenes.isActive('AudioSettingsScene'));
 const manager=(await import(base+'src/utils/AudioManager.js')).default;
 assert.equal(manager.music.key,'bgm_opening');
 options.testMusic.emit('pointerdown');step(10);snap('sound');
 options.closeModal();step(8);assert.ok(scenes.isActive('TitleScene'));
 for(const level of [1,2,3]){
   go('GameScene',{level,mode:'practice'});
   assert.equal(manager.music.key,'bgm_level_'+level);
   s.openPauseMenu();step(5);assert.equal(manager.music.paused,true);
   scenes.getScene('PauseMenuScene').resumeGame();step(7);assert.equal(manager.music.paused,false);
 }
 assert.equal(readArchive().length,5);
 console.log('PASS intro, five endings, epilogue bounds, archive collection, sound menu, track selection, game pause/resume');
};
