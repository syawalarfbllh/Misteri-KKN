const assert=require("node:assert/strict");
module.exports=async({game,s,p,step,shot})=>{
const id=s.currentLevel;
const place=(x,feet)=>{s.interaction.clear();p.respawn(x,feet-29);s.cameras.main.centerOn(x,270);step(12)};
shot('start'+id);
const g=s.geometry.pits[0];place(g.left-52,g.leftY);shot('gap'+id);
const e=s.exploration;const page=e.data.pages[0];
place(page.x,page.y+30);console.log('pages',e.world.state.pages);shot('book'+id);
const lever=e.data.switch;place(lever.x,lever.y);p.controls.touch.action=true;step(1);p.controls.touch.action=false;step(5);console.log('bridge',e.world.state.bridgeOpen,e.bridge.body.enable,e.bridge.body.x,e.bridge.body.y);shot('lever'+id);
assert.ok(e.bridge.body.enable&&e.deck.visible);assert.deepEqual(e.world.state.pages,[0]);
const cp=s.levelConfig.checkpoints[1];place(cp.x,cp.y);step(8);
console.log('checkpoint',e.world.state.checkpoints,e.canTravel(1));
e.openMap();step(4);shot('map'+id);console.log('map',game.scene.getScenes(true).map(a=>a.sys.settings.key));
assert.ok(game.scene.isActive("RouteMap"));assert.ok(e.canTravel(1));
game.scene.getScene('RouteMap').close();step(4);
console.log('close map',game.scene.getScenes(true).map(a=>a.sys.settings.key));
assert.ok(game.scene.isActive("GameScene"));
place(4600,s.levelConfig.goalY);shot('goal'+id);
}
