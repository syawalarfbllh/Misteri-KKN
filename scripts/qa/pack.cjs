const assert=require('node:assert/strict');
module.exports=async({game,s,step,shot})=>{
  const manager=game.scene,render=manager.render.bind(manager),skip=()=>{manager.isProcessing=false;};
  manager.render=skip;
  const snap=name=>{
    if(!process.env.KKN_SHOTS)return;
    s.cameras.main.centerOn(s.player.x,270);manager.render=render;step(2);shot('pack-'+name);manager.render=skip;
  };
  const start=resume=>{
    manager.stop('GameScene');manager.start('GameScene',{level:1,mode:'campaign',slot:2,resume});
    step(36);
  };
  start();
  const menu=manager.getScene('PackScene'),bag=()=>s.pack.state;
  const point=(x,y=392)=>{
    s.interaction.clear();s.player.respawn(x,y-32);s.cameras.main.centerOn(x,270);step(25);
  };
  const open=()=>{
    s.fieldHUD.buttons.pack.emit('pointerdown');step(5);
    assert.ok(manager.isPaused('GameScene')&&manager.isActive('PackScene'));
    if(s.touchControls.enabled)assert.equal(s.touchControls.pad.hidden,true);
  };
  const button=id=>{
    assert.ok(menu.controls[id]?.active,'missing control '+id);
    menu.controls[id].emit('pointerdown');step(3);
  };
  const key=code=>{menu.key({code});step(2);};
  const close=()=>{button('close');assert.ok(manager.isActive('GameScene'));if(s.touchControls.enabled)assert.ok(!s.touchControls.pad.hidden);};
  assert.equal(s.quest.act('dimas','light'),'start');
  open();
  const time=s.quest.memory.remaining,pressure=s.hunt.director.elapsed;
  for(const id of ['perban','wedang','pelita','langkah','ruwat','rajah']){
    button(id);
    assert.ok(menu.description.y+menu.description.height<290,id+' text overlaps ingredients '+menu.description.height);
    assert.ok(menu.feedback.width<840);
  }
  button('pelita');snap('bag');
  button('sirih');button('want2');snap('trade');
  assert.ok(s.pack.atPost());button('barter');assert.equal(bag().bag.garam,2);
  assert.equal(bag().bag.sirih,0);
  const before=structuredClone(bag());button('barter');assert.deepEqual(bag(),before);
  button('back');key('Digit3');key('KeyR');assert.equal(bag().bag.pelita,1);
  key('KeyX');assert.equal(bag().quick,'pelita');
  step(60);assert.equal(s.quest.memory.remaining,time);assert.equal(s.hunt.director.elapsed,pressure);
  close();assert.equal(s.playerLives,3);
  point(413);assert.ok(bag().taken.includes(0));assert.equal(bag().bag.sirih,1);
  step(20);assert.equal(bag().bag.sirih,1);
  point(520);assert.ok(bag().sanity<100&&bag().curse>0);
  const value=bag().curse;
  s.fieldHUD.buttons.quick.emit('pointerdown');step(10);
  assert.equal(bag().curse,value);assert.equal(bag().bag.pelita,0);
  assert.ok(bag().lamp>16500);s.hunt.toggleLamp();step(20);
  assert.equal(s.hunt.charge,100);snap('light');
  open();const t=bag().lamp;step(100);assert.equal(bag().lamp,t);
  button('kain');const initial=structuredClone(bag());button('barter');assert.deepEqual(bag(),initial);
  close();
  point(808);assert.equal(s.pack.atPost(),false);
  s.player.controls.touch={action:true};step(2);s.player.controls.touch={};step(2);
  assert.ok(manager.isActive('PackScene'));assert.equal(menu.index,0);snap('basket');
  button('clean');assert.ok(!manager.isActive('PackScene'));assert.equal(bag().curse,value);
  assert.equal(bag().bag.garam,1);assert.ok(!s.pack.baskets[0].box.visible);
  assert.deepEqual(bag().sealed,[0]);assert.equal(bag().bag.sirih,3);
  open();button('perban');button('craft');button('use');assert.equal(bag().bag.perban,1);
  s.playerLives=2;button('use');assert.equal(s.playerLives,3);assert.equal(bag().bag.perban,0);
  button('langkah');button('craft');button('use');assert.equal(bag().silent,15000);
  assert.equal(s.pack.noise(1,false,false),0);close();
  s.saveProgress();const save=s.session.repository.load(2);
  assert.ok(save.survival.lamp>0&&save.survival.silent>0);
  start(save);
  assert.deepEqual(bag().sealed,[0]);assert.ok(!s.pack.baskets[0].box.visible);
  assert.ok(!s.pack.items[0].visible&&bag().silent>0);assert.equal(bag().quick,'pelita');
  const retained=structuredClone(bag().bag),curse=bag().curse;
  s.quest.rewindWorld(true);step(20);
  assert.deepEqual(bag().bag,retained);assert.equal(bag().curse,curse+18);
  assert.ok(s.pack.items[0].visible&&!s.pack.baskets[0].box.visible);
  assert.equal(bag().lamp,0);assert.equal(bag().silent,0);
  s.resetLevelProgress();step(20);assert.ok(s.pack.baskets[0].box.visible);
  assert.equal(s.pack.state.bag.garam,1);assert.equal(s.quest.memory.kit,'light');
  console.log('PASS pack, pause, controls, crafting, barter, pickups, fog, basket, hotkey, healing, silence, resume, loop, reset');
};
