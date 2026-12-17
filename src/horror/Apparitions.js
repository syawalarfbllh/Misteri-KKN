// Only sample pose data. No reference to a live sprite or body survives a reset.
export class EchoTrace {
  constructor(){this.clear();}
  clear(){this.history=[];this.clock=0;}
  record(dt,sprite){
    this.clock+=dt;
    const last=this.history.at(-1);
    if(last&&Math.abs(last.x-sprite.x)>240)this.clear();
    else if(last&&this.clock-last.time<45)return;
    this.history.push({time:this.clock,key:sprite.texture.key,x:sprite.x,y:sprite.y,
      w:sprite.displayWidth,h:sprite.displayHeight,flip:sprite.flipX,rotation:sprite.rotation});
    while(this.history[0].time<this.clock-1750)this.history.shift();
  }
  ago(delay){
    for(let i=this.history.length-1;i>=0;i--)if(this.history[i].time<=this.clock-delay)return this.history[i];
    return null;
  }
}
function shade(s,key){
  const id='gema-'+key;
  if(s.textures.exists(id))return id;
  const src=s.textures.get(key).getSourceImage();
  const canvas=document.createElement('canvas');
  canvas.height=88;canvas.width=Math.max(1,Math.round(src.width*88/src.height));
  const ctx=canvas.getContext('2d');
  ctx.drawImage(src,0,0,canvas.width,88);
  ctx.globalCompositeOperation='source-in';
  ctx.fillStyle='#181632';ctx.fillRect(0,0,canvas.width,88);
  ctx.fillStyle='#86cadd';
  for(let j=0;j<88;j+=6)ctx.fillRect(0,j,canvas.width,1);
  ctx.fillStyle='#d9f9f1';ctx.fillRect(0,17,canvas.width,3);
  s.textures.addCanvas(id,canvas).setFilter(1);
  return id;
}
export class Apparitions {
  constructor(s){
    this.s=s;this.trace=new EchoTrace();
    this.ghosts=[0,1,2].map(()=>s.add.image(0,0,'player').setDepth(7).setVisible(false));
    this.fog=s.add.graphics().setDepth(6).setScrollFactor(0);
    this.reset();
  }
  reset(){
    this.seen=false;this.remaining=0;this.trace.clear();this.hide();
  }
  hide(){this.ghosts.forEach(g=>g.setVisible(false));this.fog.clear();}
  update(dt,dir,protectedZone,pursuers,light){
    this.hide();
    const s=this.s,p=s.player;
    if(protectedZone||dir.grace>0){
      this.remaining=0;this.trace.clear();return;
    }
    this.trace.record(dt,p.visual);
    this.remaining=Math.max(0,this.remaining-dt);
    if(pursuers)return;
    // A short glimpse before the first gate foreshadows Rangga's double.
    if(!this.seen&&s.currentLevel===1&&p.x>=4920&&p.x<5480&&!dir.current&&this.trace.ago(1050)){
      this.remaining=2500;this.seen=true;
      s.exploration.notify('Rangga  •  Kok langkahku terdengar dua kali?');
    }
    const elapsed=dir.elapsed;
    if(dir.current==='mist'){
      const fade=Math.min(1,(dir.event.end-elapsed)/520,(elapsed-dir.event.start-1150)/430);
      for(let j=0;j<16;j++){
        const x=(j*163+elapsed*.043)%1300-170;
        const y=198+j%5*26+Math.sin(elapsed*.002+j)*12;
        this.fog.fillStyle(0x9bcbcf,fade*.095).fillEllipse(x,y,300,33);
        this.fog.fillStyle(0xc9ede5,fade*.27).fillRect(x-86,y+5,91,1);
      }
    }else if(dir.current==='echo'||(!dir.current&&this.remaining>0)){
      const fade=dir.current?Math.min(1,(dir.event.end-elapsed)/500):Math.min(1,this.remaining/500);
      const intensity=fade*(light? .45:1)*(.72+(s.pack?.state.curse||0)*.002);
      this.ghosts.forEach((g,j)=>{
        const pose=this.trace.ago(1050+j*170);
        if(!pose||Math.abs(pose.x-p.x)<38)return;
        g.setTexture(shade(s,pose.key)).setPosition(pose.x,pose.y-2+Math.cos(elapsed*.01+j)*2)
          .setDisplaySize(pose.w,pose.h).setRotation(pose.rotation).setFlipX(pose.flip)
          .setVisible(true).setAlpha(intensity*[1,.42,.2][j]);
      });
    }
  }
}
