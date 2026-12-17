// Drive the real Player through the same virtual button input as the touch pad.
// The solver never writes position, physics, encounter or inventory state.
const assert=require('node:assert/strict');
const posts=[234,480,726];
const obstacles=[[515,'root'],[850,'blade'],[1220,'root'],[1540,'root'],[1915,'blade'],[2310,'root'],[2610,'blade'],[2880,'root']];
module.exports=({game,step,snap=()=>{},practice=false,fail=false})=>{
 const sm=game.scene, sc=sm.getScene('TrialScene'),t=sc.model;
 assert.ok(sm.isActive('TrialScene'));assert.equal(sc.screen,'intro');
 assert.equal(sc.campaign,!practice);
 const start=()=>{sc.start.bg.emit('pointerdown');step(4);assert.equal(sc.screen,'play');};
 start();
 sc.key({code:'Escape'});step(2);
 const timer=t.total;step(45);assert.equal(t.total,timer);assert.equal(sc.screen,'paused');
 start();
 const p=sc.player;
 if(fail){
   for(let i=0;i<3000&&!t.failed;i++)step(1);
   assert.equal(sc.screen,'lost');assert.equal(t.stage,0);
   start();assert.equal(t.life,t.limit);
 }
 const captured=new Set();
 const before=t.hits;
 let replayed=false;
 for(let i=0;i<6500&&!t.won;i++){
   const mode=t.mode, name=t.key+'-'+mode+'-'+t.stage;
   if(!captured.has(name)){
     captured.add(name);
     if(['listen','choose','warning','runes','escape'].includes(mode))snap(name);
   }
   if(sc.screen==='escape')start();
   assert.equal(sc.screen,'play',name+' '+t.notice);
   const b={};
   const move=x=>{
     if(Math.abs(p.x-x)>21){b.left=p.x>x;b.right=!b.left;}
     else if(p.body.blocked.down||p.body.touching.down)b.action=!p.controls.previous.action;
   };
   if(t.key==='forest'){
     if(mode==='sleep')move(posts[t.bell]);else b.down=true;
   }
   if(t.key==='mirror'&&mode==='choose'){
     if(!replayed){
       sc.key({code:'KeyH'});assert.equal(t.mode,'watch');replayed=true;
     }else move(posts[t.clones.copies.findIndex(a=>a.some((v,j)=>v!==t.clones.ref[j]))]);
   }
   if(t.key==='guardian'){
     if(mode==='warning'){
       if(t.attack==='roots'&&Math.abs(p.x-t.targetX)<150){b.left=t.targetX>480;b.right=!b.left;}
       if(t.attack==='wave'&&t.left<405)b.space=true;
       if(t.attack==='blade')b.down=true;
     }
     if(mode==='runes')move(posts[t.runes.indexOf(t.order[t.stepIndex])]);
     if(mode==='escape'){
       b.right=true;
       for(const [x,kind] of obstacles)if(p.x>=x-90&&p.x<=x+50)b[kind==='root'?'space':'down']=true;
       if(p.x>1380&&!captured.has('run')){snap('escape');captured.add('run');}
     }
   }
   const hits=t.hits;p.controls.touch=b;step(1);
   if(t.hits!==hits)console.log('hit',name,t.notice,p.x,p.body.bottom,p.crouched);
 }
 assert.equal(t.won,true,t.key+' stuck '+t.mode+' '+t.stage+' '+p.x);
 assert.equal(sc.screen,'won');assert.equal(t.hits,before,t.key+' avoidable hit');
 snap(t.key+'Won');
 console.log('PASS boss',t.key,practice?'practice':'campaign',t.stage,(t.total/1000).toFixed(1)+'s',t.hits-before,'hits');
 if(practice)sc.exit.bg.emit('pointerdown');else sc.key({code:'Enter'});
 step(30);assert.ok(sm.isActive(practice?'TrialSelect':'GameScene'));
};
