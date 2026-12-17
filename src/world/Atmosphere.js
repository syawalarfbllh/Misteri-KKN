import {prefs} from '../ui/Preferences.js';

const mod=(n,d)=>(n%d+d)%d;
const wave=Math.sin;
function bloom(scene,key,color){
  if(!scene.textures.exists(key)){
    const c=document.createElement('canvas');c.width=c.height=160;
    const ctx=c.getContext('2d'),g=ctx.createRadialGradient(80,80,1,80,80,80);
    for(const [pos,a] of [[0,1],[.18,.72],[.6,.22],[1,0]])g.addColorStop(pos,'rgba('+color+','+a+')');
    ctx.fillStyle=g;ctx.fillRect(0,0,160,160);
    scene.textures.addCanvas(key,c);
  }
  return scene.add.image(0,0,key).setScrollFactor(0);
}
const warm=s=>bloom(s,'senja-warm','255,195,91');
const smoke=s=>bloom(s,'senja-mist','180,218,222');

// Background only. Keep text, hit areas and collision sprites at their original scale.
export function frameShot(s,index){
  const bg=s.bg,scale=Math.max(960/bg.width,540/bg.height);
  s.tweens.killTweensOf(bg);
  bg.setScale(scale).setPosition(480,270);
  if(!prefs.steady)s.tweens.add({targets:bg,scale:scale*1.09,x:480+(index%2?-31:31),duration:13500,ease:'Sine.easeOut'});
}
export function titleAir(s){
  const sky=warm(s).setPosition(717,98).setScale(2.6).setDepth(.5).setAlpha(.24);
  const g=s.add.graphics().setDepth(1.5);
  const box=s.add.rectangle(751,267,330,96,0x091921,.9).setDepth(2).setStrokeStyle(1,0x8e7148);
  const line=(y,t,size,color)=>s.add.text(box.x-146,y,t,{color,fontSize:size+'px',
    fontFamily:size>16?'Georgia,serif':'Arial,sans-serif'}).setDepth(3).setOrigin(0,.5);
  line(242,'HT 04    /    17.56',14,'#f0b975');
  line(270,'“Itu suaraku di radio.”',20,'#fff0d1');
  line(294,'Padahal aku belum bicara.',15,'#b9d7ce');
  const signal=s.add.graphics().setDepth(3);
  return (ms,options)=>{
    const t=ms/1000,wind=options.steady?0:t;
    const scale=Math.max(960/s.bg.width,540/s.bg.height)*(1+.035*(1-Math.cos(wind*.23)));
    s.bg.setScale(scale).setPosition((960-s.bg.width*scale)*.69,(540-s.bg.height*scale)/2);
    sky.alpha=options.reduced ? .19:.19+.05*wave(t*.9);
    signal.clear().fillStyle(0x9edfc2,.94);
    for(let i=0;i<23;i++){
      const h=2+14*Math.abs(wave(i*.47)*wave(i*2-wind*2.7));
      signal.fillRect(787+5*i,242-h/2,2,h);
    }
    g.clear();
    if(!options.weather)return;
    for(let i=0;i<48;i++){
      const x=392+mod(i*367-wind*(4+i%7),580),y=482-mod(i*71+wind*(3+i%4),338)+5*wave(i+wind);
      g.fillStyle(0xffcc73,.15).fillCircle(x,y,3+i%3);
      g.fillStyle(0xffeaac,.75).fillRect(x-1,y-1,i%2+1,2);
    }
  };
}

export class Atmosphere {
  constructor(s){
    this.scene=s;this.time=0;this.tick=0;
    this.level=s.currentLevel;
    this.rain=this.level===2;
    this.pale=this.level===3;
    this.mist=Array.from({length:6},(_,i)=>smoke(s).setScale(2.9+i%3,.37+i*.06).setDepth(1.3));
    this.lamp=warm(s).setDepth(7.2);
    this.flag=warm(s).setDepth(5.8).setScale(1.36);
    this.shade=s.add.ellipse(0,0,38,7,0x080e1c,.48).setDepth(7.8);
    this.sky=s.add.graphics().setDepth(1.55).setScrollFactor(0);
    this.front=s.add.graphics().setDepth(20).setScrollFactor(0);
    this.wake=s.add.graphics().setDepth(8.8);
    this.stride=0;this.dust=[];
    this.update(0);
  }
  update(dt){
    const s=this.scene,p=s.player,cam=s.cameras.main;
    const dtMs=Math.min(dt,80);
    this.time+=dtMs;this.tick-=dtMs;
    const t=this.time/1000,cx=cam.scrollX,px=p.x-cx,ground=p.body.blocked.down||p.body.touching.down;
    const light=s.hunt.light||s.pack?.lit;
    const pulse=prefs.reduced?0:.04*wave(t*3.2);
    this.shade.setVisible(!p.hidden&&!p.isDead&&ground).setPosition(p.x,p.body.bottom-1);
    this.lamp.setVisible(!p.hidden&&!p.isDead).setPosition(px+(s.hunt.light?p.controller.facing*42:0),p.y)
      .setScale(light?1.82:.68).setAlpha((light ? .39:.115)+pulse);
    const post=s.checkpointFlags.find(f=>f.active&&Math.abs(f.x-p.x)<510);
    this.flag.setVisible(!!post);
    if(post)this.flag.setPosition(post.x-cx+12,post.y-41).setAlpha(.45+pulse);
    const step=p.motionState==='sprint'?175:303;
    this.stride-=dtMs;
    if(ground&&!p.hidden&&!p.isDead&&['walk','sprint'].includes(p.motionState)&&this.stride<=0){
      this.stride=step;
      s.soundscape?.foot(p.motionState==='sprint');
      if(prefs.weather)this.dust.push({x:p.x-7*p.controller.facing,y:p.body.bottom,d:p.controller.facing,t});
    }
    if(this.tick>0&&this.weather===prefs.weather)return;
    this.weather=prefs.weather;this.tick=32;
    const sky=this.sky.clear(),fore=this.front.clear(),wake=this.wake.clear();
    const drift=prefs.steady?0:t;
    this.mist.forEach((m,i)=>m.setVisible(prefs.weather)
      .setPosition(mod(i*263+drift*(7+i)-cx*(i%2 ? .23:.39),1510)-270,221+35*(i%4)+wave(i+drift*.34)*14)
      .setAlpha(this.rain ? .22:.13));
    if(!prefs.weather){this.dust=[];return;}
    this.dust=this.dust.filter(a=>t-a.t<.29);
    for(const a of this.dust){
      const f=(t-a.t)/.29;
      for(let i=0;i<4;i++)wake.fillStyle(this.rain?0x98ddeb:0xffd592,.64*(1-f))
        .fillRect(a.x-a.d*(f*17+i*2),a.y-2-(3+3*i)*wave(f*3),3,2);
    }
    // The high-contrast navigable edge is never painted over by weather.
    for(let i=0;i<(this.rain?85:43);i++){
      const x=mod(i*311.4-drift*(this.rain?88:9+i%6)-cx*(.3+(i%3)*.13),998)-14;
      if(this.rain){
        const y=mod(i*83+drift*(278+13*(i%5)),460)-20;
        sky.lineStyle(1,0xd2f6ff,.31).lineBetween(x,y,x-4,y+15);
      }else{
        const y=396-mod(i*97.7+drift*(6+i%8),300)+wave(i+drift)*6;
        const col=this.pale?0x88fff1:0xffdc74;
        sky.fillStyle(col,.13).fillCircle(x,y,4).fillStyle(col,.78).fillRect(x,y,2,2);
      }
    }
    // Close parallax layer stays within the bottom 45 px.
    for(let i=0;i<36;i++){
      const x=mod(i*113.5-cx*1.13,1060)-50,y=546-i%5;
      const h=12+33*(.5+.5*wave(i*23)),wind=5*wave(drift*1.4+i);
      fore.fillStyle(i%2?0x050e18:0x0a1920,.8);
      for(const j of [-1,0,1])fore.fillTriangle(x-6,y,x+7,y,x+wind+j*16,y-h+Math.abs(j)*6);
    }
  }
  finish(){
    for(const v of [this.lamp,this.flag,this.shade,this.sky,this.front,this.wake,...this.mist])v.setVisible(false);
  }
}
