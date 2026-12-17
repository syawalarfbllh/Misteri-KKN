const assert=require('node:assert/strict');
module.exports=async({game,s,p,step,shot})=>{
 const e=s.exploration,id=s.currentLevel;
 const go=()=>{p.respawn(e.door.x,e.door.y-31);s.cameras.main.centerOn(e.door.x,270);step(12);p.controls.touch.action=true;step(3);p.controls.touch.action=false;step(10)};
 go();assert.equal(s.isPaused,false);
 e.world.collect('pages',0);e.world.collect('pages',1);e.syncLabel();go();
 const room=game.scene.getScene('SecretRoom');
 assert.ok(game.scene.isActive('SecretRoom'));shot('r'+id);
 let before=s.score;
 // Exercise the puzzle from the room entrance without warping between boards.
 const r=room.player;
 const drive=(buttons,n)=>{r.controls.touch=buttons;step(n)};
 const walk=(target,jump=false)=>{
   const d=r.x<target?1:-1;
   for(let i=0;i<240&&(target-r.x)*d>0;i++)drive({right:d>0,left:d<0,space:jump},1);
   drive({},jump?52:10);
 };
 const climb=index=>{
   const l=room.interaction.ladders[index];
   walk(l.x-9);
   drive({up:true},46);drive({},26);
   assert.ok(Math.abs(r.body.bottom-l.top)<1,'ladder '+index+' '+r.x+' '+r.body.bottom);
 };
 const hit=expected=>{
   drive({action:true},3);drive({},5);
   console.log('symbol',room.matched,'at',Math.round(r.x),Math.round(r.body.bottom));
   assert.equal(room.matched,expected);
 };
 if(id===1){
   climb(0);hit(1);climb(1);hit(2);walk(650);walk(480,true);hit(3);
 }else if(id===2){
   climb(1);walk(497);walk(640,true);hit(1);
   walk(607);walk(460,true);hit(2);walk(424);walk(249,true);hit(3);
 }else{
   climb(0);walk(272);walk(420,true);hit(1);walk(408);walk(250,true);hit(2);
   climb(1);hit(3);
 }
 assert.ok(e.world.state.secret);assert.equal(s.score,before+200);assert.equal(e.solve(),false);
 shot('solved'+id);
 room.close();step(6);assert.ok(game.scene.isActive('GameScene'));assert.ok(s.scene.isVisible());shot('door'+id);
 step(30);go();assert.ok(game.scene.isActive('SecretRoom'));assert.equal(room.matched,3);room.close();step(3);
 console.log('PASS room',id,s.score);
}
