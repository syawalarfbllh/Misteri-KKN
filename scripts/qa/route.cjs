module.exports=async({game,s,p,step,shot})=>{
 const assert=require('node:assert/strict');game.scene.render=()=>{game.scene.isProcessing=false};
 let last='';const log=m=>console.log('L'+s.currentLevel,m,Math.round(p.x),Math.round(p.body.bottom),p.motionState,'lives',s.playerLives,'deaths',s.deathCount);
 let prevX,stuck=0,num=0,jump=0,dodge=0;
 for(let i=0;i<5200&&!s.isLevelCompleted;i++){
   let x=p.x,feet=p.body.bottom,grounded=p.body.blocked.down||p.body.touching.down;
   let low=s.geometry.ledges[s.exploration.data.crawl];
   let t={right:true};
   let gap=s.geometry.pits.find(g=>x<g.left+6&&x>=g.left-40);
   if(i-jump<34&&jump)t.space=true;
   if((gap||(x>140&&x<176))&&grounded){t.space=true;jump=i;log('leap');}
   if(x>low.left-59&&x<low.left+low.w+19)t.down=true;
   const ghost=s.ghosts.getChildren().find(g=>g.active&&g.x-x>=0&&g.x-x<40);
   if(ghost&&grounded&&i-dodge>35&&!t.down&&p.controller.cooldown<=0){t.dodge=true;dodge=i;}
   if(s.interaction.active==='ledge')t.up=true;
   p.controls.touch=t;
   step();
   if(p.isDead||p.motionState==='hurt'){if(last!==p.motionState)log('HIT');}
   if((prevX|0)===(p.x|0))stuck++;else stuck=0;
   if(stuck>50){log('STUCK');break;}
   prevX=p.x;last=p.motionState;num=i;
 }
 log(s.isLevelCompleted?'GOAL':'FAIL');console.log('frames',num,s.session.world.state.zones,s.session.world.state.checkpoints);
 assert.ok(s.isLevelCompleted,'Unreachable');
 assert.equal(s.deathCount,0);
 assert.deepEqual(s.session.world.state.zones,[0,1,2,3,4,5]);
 assert.deepEqual(s.session.world.state.checkpoints,[0,1,2,3,4,5]);
}
