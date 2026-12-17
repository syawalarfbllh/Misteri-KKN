const assert=require('node:assert/strict');
module.exports=async({game,s,p,step,shot})=>{
 game.scene.render=()=>{game.scene.isProcessing=false};
 const id=s.currentLevel,items=s.exploration.data.pages;
 const log=(...args)=>console.log('L'+id, ...args,Math.round(p.x),Math.round(p.body.bottom),p.motionState);
 const seq=[0,2,5];
 for(let j=0;j<3;j++){
   const l=s.interaction.ladders[seq[j]],target=items[j];
   s.interaction.clear();p.respawn(l.x,l.bottom-32);step(10);
   p.controls.touch={up:true};step(45);p.controls.touch={};step(8);log('ladder',j);assert.ok(Math.abs(p.body.bottom-l.top)<1);
   let takeoff=l.landingX+93;
   if(j===2&&id===2)takeoff-=3;
   p.controls.touch={right:true};
   for(let k=0;k<70&&p.x<takeoff;k++)step();log('takeoff',j);
   p.controls.touch={right:true,space:true};
   for(let k=0;k<75&&p.x<target.x-6;k++)step();
   p.controls.touch={};step(22);log('reached',j);assert.ok(s.session.world.state.pages.includes(j),'missing page '+j);
   if(j===1){
     const sw=s.exploration.data.switch;
     p.controls.touch={right:true};
     for(let k=0;k<110&&p.x<sw.x-10;k++)step();
     p.controls.touch={};step(12);log('approach lever');
     p.controls.touch={action:true};step(2);p.controls.touch={};step(3);
     assert.ok(s.session.world.state.bridgeOpen,'lever failed');
   }
 }
 console.log('ALL PAGES',s.session.world.state.pages);
}
