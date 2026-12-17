const assert=require('node:assert/strict');
// Exercise every pickup and decision at its actual Arcade floor or platform.
module.exports=async({game,s,p,step,shot})=>{
  const render=game.scene.render.bind(game.scene),skip=()=>{game.scene.isProcessing=false};
  game.scene.render=skip;
  const snap=name=>{
    if(!process.env.KKN_SHOTS)return;
    s.cameras.main.centerOn(p.x,270);game.scene.render=render;step(2);shot('survival-'+name+s.currentLevel);game.scene.render=skip;
  };
  const {pack,hunt}=s,v=pack.state,scene=game.scene;
  const place=(x,y)=>{
    s.interaction.clear();p.respawn(x,y-32);s.cameras.main.centerOn(x,270);step(18);
    assert.ok(Math.abs(p.body.bottom-y)<2,'unexpected ground at '+x);
  };
  const act=()=>{p.controls.touch={action:true};step(2);p.controls.touch={};step(4);};
  assert.equal(s.session.mode,'practice');
  const go=pack.layout;
  for(const node of go.nodes){
    const n=v.bag[node.id];place(node.x,node.y);
    assert.equal(v.bag[node.id],n+node.count,'node '+node.index);
    assert.ok(v.taken.includes(node.index));assert.ok(!pack.items[node.index].visible);
  }
  for(const f of go.fog){
    v.curse=0;v.sanity=100;s.jamuAuraTime=0;place((f.left+f.right)/2,f.bottom);step(13);
    assert.ok(v.sanity<99&&v.curse>3,'mist '+f.left);
  }
  v.curse=0;v.sanity=100;
  for(const n of go.baskets){
    place(n.x,n.y);const before=v.curse;act();
    assert.ok(scene.isActive('PackScene'));const menu=scene.getScene('PackScene');
    assert.equal(menu.index,n.index);
    menu.key({code:'Escape'});step(22);
    assert.ok(pack.baskets[n.index].box.visible);act();assert.equal(menu.index,n.index);
    menu.key({code:n.index===0?'Digit1':'Digit3'});step(5);
    assert.ok(scene.isActive('GameScene'));assert.ok(v.sealed.includes(n.index));
    assert.equal(v.curse,n.index===0?before+24:before-20);
    assert.ok(!pack.baskets[n.index].box.visible);
  }
  // Confirm that the real interaction prompt still admits a hide after adding supplies.
  const home=s.levelConfig.exploration.hiding[0];
  place(home.x,home.y);act();assert.ok(p.hidden);
  v.sanity=21;step(80);assert.ok(v.sanity>30);
  act();assert.ok(!p.hidden);
  v.sanity=15;v.curse=76;step(12);snap('panic');
  assert.equal(pack.sensitivity,1.26);assert.ok(pack.edge.visible);
  assert.equal(hunt.status.noise,32);s.fieldHUD.toggle();step(1);assert.equal(s.fieldHUD.numbers[2].text,'32%');s.fieldHUD.toggle();
  assert.ok(pack.action('craft','ruwat').ok);assert.ok(pack.action('use','ruwat').ok);
  assert.equal(v.curse,44);assert.equal(pack.sensitivity,1.13);
  assert.ok(pack.action('use','wedang').ok);assert.ok(!pack.edge.visible);
  assert.ok(pack.action('craft','rajah').ok);
  assert.ok(pack.action('use','rajah').ok);assert.ok(v.ward);
  const g=s.ghosts.getChildren()[0],life=s.playerLives;
  p.respawn(g.x,g.initialY);hunt.director.grace=0;
  g.brain.enter('strike');s.handlePlayerHitGhost(p,g);
  assert.equal(s.playerLives,life);assert.ok(!v.ward);assert.ok(hunt.director.grace>=2000);
  s.handlePlayerHitGhost(p,g);assert.equal(s.playerLives,life);
  v.curse=64;v.sanity=50;s.session.world.state.pages=[0,1];assert.ok(s.exploration.solve());
  assert.equal(v.curse,39);assert.equal(v.sanity,75);
  assert.ok(!s.exploration.solve());assert.equal(v.curse,39);
  assert.equal(s.session.repository.load(1),null);
  console.log('PASS field L'+s.currentLevel,'12 pickups, '+go.fog.length+' hazard zones, both baskets, hide, panic, cure, ward, secret, practice isolation');
};
