const assert=require('node:assert/strict');
module.exports=async({game,s,step})=>{
  const scenes=game.scene;
  scenes.getScenes(false).forEach(sc=>scenes.stop(sc.sys.settings.key));
  scenes.start('GameScene',{level:1,mode:'campaign',slot:1});step(20);
  const h=s.fieldHUD, cam=s.cameras.main;
  const at=(target,x,y)=>{
    const hits=s.input.manager.hitTest({x,y},[target],cam,[]);
    assert.ok(hits.includes(target),'missed '+x+', '+y+' camera '+Math.round(cam.scrollX)+' factor '+target.scrollFactorX);
  };
  cam.preRender();
  at(h.buttons.mission,420,45);
  at(h.buttons.details,110,40);
  s.player.respawn(146,360);step(25);cam.preRender();
  const prompt=s.interaction.prompt;
  assert.ok(prompt.visible&&s.interaction.canTap);
  at(prompt,prompt.x-cam.scrollX,prompt.y-15-cam.scrollY);
  s.player.respawn(2045,361);step(65);
  // Advance camera smoothing when KKN_FAST skips rendering.
  for(let i=0;i<30;i++)cam.preRender();
  assert.ok(cam.scrollX>800);
  assert.ok(h.tools.visible);
  at(h.buttons.mission,420,45);
  at(h.buttons.details,110,40);
  at(h.buttons.map,665,42);
  at(h.buttons.pack,750,42);
  at(h.buttons.pause,835,42);
  for(const name of ['flash','radio','quick','proof']){
    const b=h.buttons[name];at(b,b.x,503);
  }
  console.log('PASS Phaser hit tests at spawn, next to Dimas and after camera scroll',s.touchControls.enabled?'touch':'desktop');
};
