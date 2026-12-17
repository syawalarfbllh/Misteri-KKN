const assert=require('node:assert/strict');
module.exports=async({game,s,step,shot})=>{
 const path=+process.env.LVL===2?1:0,slot=2;
 const alt=process.env.ALT||'';
 const investigate=!!process.env.INVESTIGATE;
 const render=game.scene.render.bind(game.scene);
 const skip=()=>{game.scene.isProcessing=false};
 game.scene.render=skip;
 function snap(name){
   if(!process.env.KKN_SHOTS)return;
   s.cameras.main?.centerOn(s.player.x,270);game.scene.render=render;step(2);shot(name);game.scene.render=skip;
 }
 const restart=resume=>{
   game.scene.stop('GameScene');game.scene.start('GameScene',{level:1,mode:'campaign',slot,resume});step(35);
 };
 restart();
 const radio=()=>game.scene.getScene('RadioScene');
 function open(name){
   const p=s.player;
   console.log('visit',name,s.currentLevel,Math.round(p.x),Math.round(p.body.bottom),s.quest.target,p.motionState);
   if(name==='journal')s.fieldHUD.buttons.mission.emit('pointerdown');else p.controls.touch={action:true};
   step(2);p.controls.touch={};step(4);
   assert.ok(game.scene.isActive('RadioScene'),'dialogue '+name);
   if(s.touchControls.enabled)assert.equal(s.touchControls.pad.hidden,true);
   assert.equal(radio().site,name);assert.ok(game.scene.isPaused('GameScene'));
   const t=s.quest.memory.remaining,d=s.hunt.director.elapsed;
   step(50);assert.equal(s.quest.memory.remaining,t);assert.equal(s.hunt.director.elapsed,d);
   assert.ok(radio().bodyText.height<135,'dialogue too tall');
   for(const row of radio().rows)if(row.label.visible)assert.ok(row.label.width<492,'option too wide');
 }
 const pick=i=>{radio().rows[i].bg.emit('pointerdown');step(5);};
 function walk(target){
   let jump=-100,dodge=-100;
   const p=s.player;
   for(let i=0;i<2500&&p.x<target-10&&!s.isLevelCompleted;i++){
     const x=p.x,grounded=p.body.blocked.down||p.body.touching.down;
     const low=s.geometry.ledges[s.exploration.data.crawl],t={right:true};
     const gap=s.geometry.pits.find(g=>x<g.left+6&&x>=g.left-40);
     if(i-jump<34)t.space=true;
     if((gap||target>200&&x>140&&x<176)&&grounded){t.space=true;jump=i;}
     if(x>low.left-59&&x<low.left+low.w+19)t.down=true;
     const ghost=s.ghosts.getChildren().some(g=>g.active&&g.x-x>=0&&g.x-x<40);
     if(ghost&&target-x>170&&grounded&&i-dodge>35&&!t.down&&p.controller.cooldown<=0){t.dodge=true;dodge=i;}
     if(s.interaction.active==='ledge')t.up=true;
     p.controls.touch=t;step();
   }
   p.controls.touch={};step(36);
   assert.equal(s.deathCount,0,'death on route');
   assert.ok(s.isLevelCompleted||Math.abs(p.x-target)<37,'stuck at '+p.x+' en route to '+target);
 }
 function ask(){
   if(!investigate&&!(alt==='empty'&&s.currentLevel===1))return;
   if(s.player.x<135)walk(149);
   step(22);open('friend');snap('friend'+s.currentLevel);
   if(alt==='empty'){pick(1);assert.ok(s.quest.party[0].missing);return;}
   pick(0);
   assert.equal(s.quest.local,'search');
 }
 function inspect(){
   if(!investigate)return;
   walk(s.quest.job.x);
   open('object');snap('object'+s.currentLevel);pick(0);
   assert.ok(s.quest.party[s.currentLevel-1].ready);
   assert.ok(s.quest.memory.file.proof.includes(s.currentLevel-1));
 }
 function contribute(){
   if(!process.env.DONATE)return;
   const id=s.currentLevel;
   walk(s.checkpointFlags[0].x);assert.ok(s.pack.canDeliver());
   s.player.controls.touch={action:true};step(3);s.player.controls.touch={};step(4);
   assert.ok(game.scene.isActive('PackScene'));
   const menu=game.scene.getScene('PackScene');
   assert.equal(menu.index,'help');assert.ok(menu.description.y+menu.description.height<262);
   snap('titipan'+id);
   if(id===2)menu.key({code:'Enter'});else menu.controls.deliver.emit('pointerdown');
   step(5);assert.ok(game.scene.isActive('GameScene'),JSON.stringify(s.pack.state.bag));
   assert.deepEqual(s.pack.state.helped,[1,2,3].slice(0,id));assert.ok(!s.pack.canDeliver());
   assert.deepEqual(s.session.repository.load(slot).survival.helped,s.pack.state.helped);
   console.log('PASS delivery',id,s.pack.state.helped);
 }
 function tour(){
   const level=s.currentLevel;
   for(const [i,point] of s.levelConfig.exploration.relays.entries()){
     assert.equal(s.quest.targetX,point.x);assert.equal(s.quest.permitGoal(),false);
     walk(point.x);step(18);
     const p=s.player;
     assert.equal(s.session.world.state.checkpoint,i+3);
     assert.ok(s.quest.seals.near());
     if(i===0){
       p.controls.touch={right:true};step(32);p.controls.touch={};step(10);
       assert.ok(p.x<point.x+57,'should be held at barrier');
       snap('trail'+level);
       if(level===1){s.exploration.openMap();step(4);snap('route');game.scene.getScene('RouteMap').close();step(7);}
     }
     const go=()=>{p.controls.touch={action:true};step(3);p.controls.touch={};step(3);assert.ok(game.scene.isActive('SealScene'),'open seal '+i);};
     go();
     const sc=game.scene.getScene('SealScene');
     if(i===0){
       sc.key({code:'Escape'});step(25);assert.equal(s.session.world.state.relays,0);go();
     }
     const puzzle=sc.puzzle,time=s.hunt.director.elapsed;
     const hit=k=>{if(s.touchControls.enabled)sc.buttons[k].emit('pointerdown');else sc.key({code:'Digit'+(k+1)});step(4);};
     if(level===2){
       hit(0);assert.equal(puzzle.moves,0);step(300);
       if(i===0){hit((puzzle.pattern[0]+1)%3);assert.ok(sc.playing);step(340);}
     }
     assert.ok(sc.instruction.height<62);assert.equal(sc.playing,false);
     snap('seal'+level+'-'+i);
     sc.key({code:'KeyH'});assert.equal(sc.cue,puzzle.hint());
     for(let j=0;j<19&&!puzzle.won;j++)hit(puzzle.hint());
     assert.ok(puzzle.won);assert.equal(time,s.hunt.director.elapsed);
     if(i===2)snap('solved'+level);
     const pending=s.quest.seals.trial;
     if(pending){
       assert.equal(s.session.repository.load(slot).relays,i);
       assert.ok(s.quest.seals.gates[i].block.body.enable);
       assert.equal(s.quest.seals.unlock(i),false);
     }
     sc.leave.area.emit('pointerdown');step(24);
     if(pending){
       assert.ok(game.scene.isPaused('GameScene'));
       require('./play-trial.cjs')({game,step,snap});
       assert.equal(s.quest.seals.trial,null);
     }
     assert.ok(game.scene.isActive('GameScene'));
     assert.equal(s.session.repository.load(slot).relays,i+1);
     assert.equal(s.quest.seals.gates[i].block.body.enable,false);
     assert.equal(s.quest.seals.unlock(i),false);
     if(i===1&&level===1){
       const save=s.session.repository.load(slot);
       restart(save);
       assert.equal(s.session.world.state.relays,2);assert.ok(s.quest.seals.gates[2].block.body.enable);
       assert.ok(!s.quest.seals.gates[1].block.body.enable);assert.equal(s.player.x,s.checkpointFlags[4].x);
       s.exploration.openMap();step(4);game.scene.getScene('RouteMap').onKey({code:'Digit4'});step(22);
       assert.equal(s.player.x,s.checkpointFlags[3].x);
       s.exploration.openMap();step(4);game.scene.getScene('RouteMap').onKey({code:'Digit5'});step(22);
       assert.equal(s.player.x,s.checkpointFlags[4].x);
     }
     console.log('PASS seal',level,i+1,'saved at',s.session.world.state.checkpoint);
   }
 }
 function finish(level){
   if(level<3)tour();
   walk(s.levelConfig.goalX);
   assert.ok(s.isLevelCompleted,'goal blocked');assert.equal(s.currentLevel,level);
   const saved=s.session.repository.load(slot);
   if(level===3){assert.equal(saved,null);return;}
   assert.equal(saved.level,level+1);
   s.switchLevel(level+1,s.score);step(45);
   assert.equal(s.currentLevel,level+1);
   assert.equal(s.quest.memory.kit,path?'echo':'light');
 }
 assert.equal(s.quest.target,'dimas');assert.equal(s.quest.permitGoal(),false);
 restart();snap('village');
 if(path){
   walk(500);open('journal');assert.equal(radio().page.options[0][0],'home');pick(0);
   assert.equal(s.player.x,88);assert.equal(s.quest.memory.kit,null);
 }
 walk(149);open('dimas');snap('dimas');pick(path);
 assert.equal(s.quest.target,'tower');
 if(path){
   s.quest.memory.remaining=36;step(6);assert.equal(s.quest.memory.loops,1);
   assert.equal(s.player.x,88);assert.equal(s.quest.target,'tower');
 }
 walk(2046);snap('gardu');open('tower');snap('tower');
 const score=s.score,coins=[...s.session.world.state.coins];pick(path);
 if(path){
   assert.equal(s.quest.target,'rewind');restart(s.session.repository.load(slot));
   assert.equal(s.quest.target,'rewind');open('journal');snap('journal');pick(0);
 }
 assert.equal(s.quest.target,'dimas');assert.equal(s.quest.memory.loops,1+path);
 assert.equal(s.score,score);assert.deepEqual(s.session.world.state.coins,coins);
 assert.equal(s.player.x,88);assert.equal(s.session.world.state.checkpoint,null);
 walk(149);open('dimas');pick(2);assert.ok(game.scene.isActive('RadioScene'));
 assert.equal(s.quest.memory.warned,false);snap('hint');pick(path);assert.equal(s.quest.memory.warned,true);
 open('journal');pick(0);assert.equal(radio().site,'guide');snap('guide');pick(1);
 assert.equal(s.quest.target,'goal');ask();contribute();inspect();finish(1);
 assert.equal(s.quest.target,'cabin');ask();contribute();walk(2265);open('cabin');snap('cabin');pick(path);
 assert.equal(s.quest.memory.choice,path?'proof':'guide');assert.equal(radio().site,'naya');snap('naya');pick(path);
 assert.equal(s.quest.target,'goal');inspect();finish(2);
 assert.equal(s.quest.target,'gate');ask();contribute();inspect();tour();walk(12580);open('gate');snap('gate');pick(1);
 assert.ok(game.scene.isActive('RadioScene'));assert.equal(s.quest.memory.rescued,false);
 radio().key({code:path?'Digit1':'Digit3'});step(5);
 assert.equal(s.quest.memory.rescued,true);assert.equal(s.quest.target,'verdict');
 assert.equal(radio().site,'verdict');snap('verdict');
 if(investigate){
   pick(2);const board=game.scene.getScene('CaseScene');
   assert.ok(game.scene.isActive('CaseScene'));snap('board');
   const tap=id=>{board.controls[id].emit('pointerdown');step(4);};
   tap('card0');tap('card1');assert.deepEqual(s.quest.memory.file.links,[]);
   for(const pair of [[0,4],[1,2],[3,5]]){for(const k of pair)tap('card'+k);}
   assert.deepEqual(s.quest.memory.file.links,[0,1,2]);snap('linked');
   tap('tab1');snap('party');tap('tab2');snap('history');
   tap('close');assert.ok(game.scene.isActive('RadioScene'));
   assert.ok(game.scene.isPaused('GameScene'));assert.equal(radio().site,'verdict');
   snap('complete');pick(2);
 }else pick(['rope','alone'].includes(alt)?1:0);
 const call=game.scene.getScene('CallScene');
 assert.ok(game.scene.isActive('CallScene'));assert.equal(s.quest.memory.file.end,null);
 snap('panggilan');
 const seq=investigate?[4,3,0,1,2]:['rope','alone'].includes(alt)?[2,3,4]:[3,4];
 call.key({code:'Digit1'});step(4);
 assert.equal(call.call.index,0);
 call.key({code:'Escape'});step(6);
 assert.ok(game.scene.isActive('RadioScene'));assert.equal(s.quest.memory.file.end,null);
 pick(seq.length===5?2:seq.length===3?1:0);
 for(const i of seq){
   if(s.touchControls.enabled)call.tiles[i].tile.emit('pointerdown');
   else call.key({code:'Digit'+(i+1)});
   step(6);
 }
 assert.ok(game.scene.isActive('GameScene'));assert.equal(s.quest.memory.file.end,investigate?'names':seq.length===3?'bait':'off');
 assert.equal(s.quest.target,'goal');finish(3);
 s.goToEndingStory();step(45);assert.ok(game.scene.isActive('EndingScene'));
 assert.match(game.scene.getScene('EndingScene').slides[1].text,path?/kaset/:/tanda tangan/);
 const ending=game.scene.getScene('EndingScene');
 assert.equal(ending.slides[1].text.includes('Tiga bendera'),Boolean(process.env.DONATE));
 assert.equal(ending.outcome,investigate?'together':alt||'home');console.log('PASS ending',ending.outcome);
 if(investigate)console.log('PASS branch, field investigation, support, board links, team, history and true ending');
 if(process.env.DONATE){
   ending.displaySlide(1);ending.handleAdvance();snap('surat');
   assert.ok(ending.narrativeText.y+ending.narrativeText.height<ending.promptHint.y-5);
 }
 console.log('PASS campaign',path?'echo and proof':'light and guide','3 levels, no deaths, pause, choices, rewind, gate, epilogue');
};
