import {prefs} from "../ui/Preferences.js";
import {AreaManager} from "./AreaManager.js";
import {doorPoint,ROOMS,drawRune} from "./Secrets.js";
import { zoneIndex, bridgeRect } from "./Geometry.js";
import { addSolid } from "./WorldGeometry.js";
import AudioManager from "../utils/AudioManager.js";

export class Exploration {
  constructor(scene){
    this.scene=scene;
    this.data=scene.levelConfig.exploration;
    this.world=scene.session.world;
    this.areas=new AreaManager(scene.levelConfig,this.world);
    const s=scene;
    this.pages=this.data.pages.map(({x,y},i)=>{
      const page=s.add.container(x,y).setDepth(7);
      page.drawRange=[x-32,x+32];
      const icon=s.add.graphics();
      icon.fillStyle(0xffd47b,.14).fillCircle(0,0,19);
      icon.fillStyle(0x2b1e27).fillRect(-10,-12,20,24);
      icon.fillStyle(0xffe09a).fillRect(-8,-10,16,20);
      icon.fillStyle(0xfff4cd).fillRect(-6,-10,12,17);
      icon.fillStyle(0x684539);
      for(const v of [-6,-3,0])icon.fillRect(-4,v,8,1);
      icon.fillStyle(0xb33232).fillRect(0,3,5,5);
      page.add(icon);page.setAngle(-9);
      s.tweens.add({targets:page,y:y-5,yoyo:true,repeat:-1,ease:'Sine.easeInOut',duration:1200});
      page.setVisible(!this.world.state.pages.includes(i));
      return page;
    });
    this.makeBridge(bridgeRect(s.levelConfig));
    this.door=doorPoint(s.levelConfig,s.currentLevel);
    this.portal=s.add.graphics().setDepth(4);
    this.portal.drawRange=[this.door.x-40,this.door.x+40];
    this.zone=-1;
    this.toast=s.add.text(480,465,'',{fontFamily:'Arial, DejaVu Sans, sans-serif',fontSize:'15px',color:'#fff0c7',backgroundColor:'#101519',align:'center',wordWrap:{width:416},padding:{x:12,y:7}}).setOrigin(.5,1).setDepth(119).setScrollFactor(0).setVisible(false);
    this.syncLabel();
  }
  // Two upright leaves form visible, solid barriers. Their horizontal collider
  // is installed only when the hinges reach the bottom stop.
  makeBridge(b){
    const s=this.scene;
    this.span=b;this.motion=0;
    this.path=s.add.graphics().setDepth(3);
    // Batch the jump guide as 15 copies of the same small sprite. WebGL would
    // otherwise tessellate 30 tiny circles on every frame near a gap.
    if(!s.textures.exists('arc-dot')){
      const tile=document.createElement('canvas');tile.width=tile.height=16;
      const c=tile.getContext('2d');
      for(const [radius,color] of [[6.8,'rgba(22,20,31,.69)'],[3.7,'rgba(255,219,132,.95)']]){
        c.fillStyle=color;c.beginPath();c.arc(8,8,radius,0,Math.PI*2);c.fill();
      }
      s.textures.addCanvas('arc-dot',tile);
    }
    this.dots=Array.from({length:15},()=>s.add.image(0,0,'arc-dot').setScale(.5).setDepth(3).setVisible(false));
    // A group ends at a longer rest area or a bridge. Its count works
    // from either side so a player returning for an item gets the same help.
    const gaps=s.geometry.pits;
    const chain=(i,j)=>i>=0&&j<gaps.length&&i!==this.data.crossing&&j!==this.data.crossing&&gaps[j].left-gaps[i].right<=270;
    for(let i=0;i<gaps.length;i++){
      let a=i,b=i;
      while(chain(a-1,a))a--;
      while(chain(b,b+1))b++;
      gaps[i].order=i-a+1;gaps[i].count=b-a+1;
    }
    this.bridge=addSolid(s,b);
    this.leaves=[];this.uprights=[];
    const length=b.w/2;
    for(const side of [1,-1]){
      const x=side===1?b.left:b.left+b.w;
      const g=s.add.graphics().setPosition(x,b.top).setScale(side,1).setDepth(4);
      this.leaves.push(g);
      g.drawRange=[x-length-40,x+length+40];
      this.uprights.push(addSolid(s,{left:x-(side===1?0:18),top:b.top-length,w:18,h:length+2,kind:'upright'}));
      g.fillStyle(0x19151e).fillRect(0,0,length,18);
      for(let j=0;j<length;j+=16){
        const w=Math.min(15,length-j);
        g.fillStyle(j%32?0xad7343:0x96613b).fillRect(j,1,w,13);
        g.fillStyle(0xf9cb80).fillRect(j,0,w,3);
        g.fillStyle(0x674131).fillRect(j+2,10,Math.max(1,w-4),2);
        g.fillStyle(0x342524).fillRect(j+3,5,2,2);
      }
      for(let j=0;j<length-28;j+=32){
        g.lineStyle(4,0x302329).lineBetween(j,14,j+16,25).lineBetween(j+16,25,j+32,14);
        g.lineStyle(1,0xaf8056).lineBetween(j,13,j+16,24).lineBetween(j+16,24,j+32,13);
        g.fillStyle(0xf2b464).fillCircle(j+16,24,2);
      }
      g.fillStyle(0x211c26).fillRect(length-13,-2,13,22);
      g.fillStyle(0xd4984f).fillRect(length-11,-1,8,20);
      for(const y of [4,14])g.fillStyle(0x392d30).fillCircle(length-7,y,2);
      const base=s.add.graphics().setPosition(x,b.top).setScale(side,1).setDepth(5);
      base.drawRange=[x-48,x+48];
      base.fillStyle(0x1c1922).fillRect(-33,-7,43,26).fillRect(-22,-91,13,91);
      base.fillStyle(0x7f5039).fillRect(-20,-89,8,82);
      base.fillStyle(0xc18d5d).fillRect(-19,-88,2,78);
      for(const k of [-72,-19])base.fillStyle(0xcc9351).fillRect(-23,k,15,5);
      base.fillStyle(0x251c20).fillCircle(-16,-92,10).fillCircle(2,4,11);
      for(const [u,v] of [[-16,-92],[2,4]])base.lineStyle(2,0xe9ba71).strokeCircle(u,v,7).fillStyle(0xd69453).fillCircle(u,v,2.5);
    }
    this.cables=s.add.graphics().setDepth(3);
    this.handle=s.add.graphics().setDepth(11);
    this.cables.drawRange=[b.left-55,b.left+b.w+55];
    this.handle.drawRange=[this.data.switch.x-42,this.data.switch.x+42];
    const {x,y}=this.data.switch;
    this.tapLever=s.add.zone(x,y-23,66,70).setDepth(14).setInteractive({useHandCursor:true});
    this.tapLever.on('pointerdown',()=>{
      if(s.isPaused||s.player.isDead||this.motion||this.world.state.bridgeOpen)return;
      if(this.nearLever())s.player.controls.tapped.add('action');
      else this.notify('Dekati tuas merah dulu, lalu ketuk tuas.');
    });
    this.refreshBridge();
  }
  pose(t){
    const b=this.span,g=this.cables.clear(),theta=(1-t)*Math.PI/2;
    for(const [i,arm] of this.leaves.entries()){
      const dir=i===0?1:-1;
      arm.setRotation(-dir*theta);
      const u=arm.x-dir*16,v=b.top-92,px=arm.x+dir*(b.w/2-9)*Math.cos(theta),py=b.top-(b.w/2-9)*Math.sin(theta);
      g.lineStyle(4,0x211d27).lineBetween(u,v,px,py);
      g.lineStyle(1.5,0xb78c59).lineBetween(u,v-1,px,py-1);
      const color=t===1?0x85f7c0:0xff7848;
      g.fillStyle(color,.18).fillCircle(u,v-18,16).fillStyle(color).fillCircle(u,v-18,5);
      g.fillStyle(0xffefbb).fillCircle(u,v-19,2.5);
    }
    const {x,y}=this.data.switch,h=this.handle.clear(),u=x-15+30*t,v=y-40+8*Math.abs(2*t-1);
    h.fillStyle(0x121724).fillRect(x-21,y-14,42,14).fillRect(x-17,y-18,34,7);
    h.fillStyle(0x996744).fillRect(x-18,y-11,36,9);
    for(let j=-15;j<=10;j+=9)h.lineStyle(3,0xf7c66d).lineBetween(x+j,y-4,x+j+4,y-10);
    h.lineStyle(9,0x1b1620).lineBetween(x,y-14,u,v).lineStyle(4,0xffdf98).lineBetween(x,y-14,u,v);
    h.fillStyle(0xffb961).fillCircle(x,y-14,6).fillStyle(0x1f1e27).fillCircle(x,y-14,3);
    const color=t===1?0x75edb4:0xff5533;
    h.fillStyle(color,.21).fillCircle(u,v,16).fillStyle(0x141621).fillCircle(u,v,10);
    h.fillStyle(color).fillCircle(u,v,8).fillStyle(0xffefbd).fillCircle(u-2,v-3,3);
  }
  refreshBridge(){
    const open=this.world.state.bridgeOpen;
    this.motion=0;
    this.bridge.body.enable=open;
    for(const body of this.uprights)body.body.enable=!open;
    this.tapLever.input.enabled=!open;
    this.pose(open?1:0);
  }
  nearLever(){
    const p=this.scene.player,t=this.data.switch;
    return Math.abs(p.x-t.x)<96&&Math.abs(p.body.bottom-t.y)<7&&
      (p.body.blocked.down||p.body.touching.down)&&!p.hidden&&!p.isDead;
  }
  lower(){
    const s=this.scene;
    if(!this.nearLever()||s.isPaused||this.motion||this.world.state.bridgeOpen)return;
    this.motion=prefs.reduced?1:780;
    s.hunt.protect(2300);
    s.player.setVelocity(0,0);
    AudioManager.playTone(162,'triangle',.45,.16,.004,66);
  }
  lowerStep(dt){
    this.motion=Math.max(0,this.motion-dt);
    const f=1-this.motion/780;
    if(this.motion){this.pose(f*f*(3-2*f));return;}
    if(this.world.openBridge()){
      this.refreshBridge();
      this.scene.saveProgress();
      AudioManager.playTone(94,'triangle',.26,.18,.004,42);
      this.notify('Jembatan siap. Jalan terus ke kanan.');
    }
  }
  jumpTrail(){
    const s=this.scene,p=s.player,dir=p.controller.facing;
    const i=s.geometry.pits.findIndex(g=>dir>0?p.x>=g.left-194&&p.x<g.right:p.x<=g.right+194&&p.x>g.left);
    const active=i>=0&&i!==this.data.crossing&&prefs.guided&&!p.isDead&&!p.hidden&&!s.interaction.active;
    const key=active?i*2+(dir>0?1:0):-1;
    if(key===this.arcKey)return;
    this.arcKey=key;
    const pen=this.path.clear();
    for(const dot of this.dots)dot.setVisible(active);
    if(!active)return;
    const pit=s.geometry.pits[i];
    const start=(dir>0?pit.left:pit.right)-dir*34;
    const top=dir>0?pit.leftY:pit.rightY;
    const dy=(dir>0?pit.rightY:pit.leftY)-top;
    // 210 px/s, 455 px/s, gravity 950 px/s². Dots mark the feet.
    const duration=(455+Math.sqrt(455*455+1900*dy))/950;
    for(let j=1;j<=15;j++){
      const t=duration*j/16,x=Math.round(start+dir*210*t),y=Math.round(top-455*t+475*t*t);
      this.dots[j-1].setPosition(x,y);
    }
    const end=start+dir*210*duration;
    pen.lineStyle(5,0x10212b).lineBetween(end-6,top+dy-20,end,top+dy-14).lineBetween(end+6,top+dy-20,end,top+dy-14);
    pen.lineStyle(2.5,0xaaffe2).lineBetween(end-6,top+dy-20,end,top+dy-14).lineBetween(end+6,top+dy-20,end,top+dy-14);
  }
  syncDoor(){
    const {x,y}=this.door,g=this.portal,ready=this.world.state.pages.length>=2;
    g.clear();
    const color=this.world.state.secret?0x7cdb9d:ready?0xffd486:0xb1a0a1;
    g.fillStyle(0x12111e).fillRect(x-22,y-72,44,72);
    g.fillStyle(ready?0x442c32:0x2c262c).fillRect(x-15,y-62,30,62);
    g.fillStyle(0x6b4b43).fillRect(x-25,y-72,50,5).fillRect(x-24,y-10,5,10).fillRect(x+19,y-10,5,10);
    g.lineStyle(2,color).strokeRect(x-16,y-63,32,62);
    drawRune(g,2,x,y-40,color,10);
    g.fillStyle(color).fillRect(x-1,y-42,3,4);
    for(let i=0;i<2;i++)g.fillStyle(this.world.state.pages.length>i?0xffd486:0x68535a).fillCircle(x-6+i*12,y-17,3);
  }
  solve(){
    if(this.world.state.secret||this.world.state.pages.length<2)return false;
    this.world.state.secret=true;this.scene.score+=200;this.scene.pack?.onSecret();
    this.scene.updateHUD();this.scene.saveProgress();this.syncDoor();
    this.notify('Segel terbuka  ·  +200 poin  ·  Waras +25  ·  Kutuk −25');
    return true;
  }
  syncLabel(){
    this.syncDoor();
    const s=this.scene;
    this.zone=zoneIndex(s.levelConfig,s.player.x);
    this.zoneName=this.data.zones[this.zone].name;
    const modeLabel={replay:'Ulang Bab',gate:'Gerbang',plus:'Perjalanan+'}[s.session.variant]
      || (s.session.mode==='practice'?'Latihan':'Slot '+s.session.slot);
    this.modeLabel=modeLabel;
  }
  notify(text){
    this.toast.setText(text).setVisible(true);
    this.remaining=4200;
  }
  update(delta){
    this.jumpTrail();
    if(this.motion)this.lowerStep(delta);
    const s=this.scene,p=s.player;
    if(this.remaining>0){
      this.remaining-=delta;
      this.toast.setVisible(this.remaining>0);
    }
    if(p.isDead)return;
    const next=zoneIndex(s.levelConfig,p.x);
    if(next!==this.zone)this.syncLabel();
    if(this.areas.enter(next,p.body.blocked.down||p.body.touching.down))s.saveProgress();
    for(let i=0;i<this.pages.length;i++){
      const page=this.pages[i];
      if(!page.visible||p.hidden||Math.abs(p.body.center.x-page.x)>21||p.body.top>page.y+11||p.body.bottom<page.y-11)continue;
      if(this.world.collect('pages',i)){
        page.setVisible(false);
        const entry=this.data.pages[i];
        const points=this.world.state.pages.length===3?150:50;
        s.score+=points;s.updateHUD();this.syncLabel();s.saveProgress();
        s.showFloatingText(p.x,p.y-55,'+'+points,'#ffda8b');AudioManager.playCoin();
        this.notify(entry.title+'  ·  '+this.world.state.pages.length+'/3\n'+entry.body);
      }
    }
  }
  interact(input,grounded){
    const s=this.scene,p=s.player;
    if(grounded&&Math.abs(p.x-this.door.x)<35&&Math.abs(p.body.bottom-this.door.y)<6){
      const ready=this.world.state.pages.length>=2;
      s.interaction.offer(ready?'E / AKSI   '+ROOMS[s.currentLevel].name:'Opsional  ·  Catatan '+this.world.state.pages.length+'/2');
      if(ready&&input.actionPressed&&!s.isPaused){
        s.isPaused=true;s.touchControls.visible(false);s.saveProgress();
        s.scene.launch('SecretRoom');s.scene.setVisible(false);s.scene.pause();
      }
      return true;
    }
    if(this.world.state.bridgeOpen||!grounded||!this.nearLever())return false;
    s.interaction.offer('E / AKSI   Turunkan jembatan');
    if(input.actionPressed)this.lower();
    return true;
  }
  openMap(){
    const s=this.scene;
    if(s.isPaused||s.isLevelCompleted||s.transitioning||s.player.isDead)return;
    s.isPaused=true;s.touchControls.visible(false);
    s.scene.launch('RouteMap');s.scene.pause();
  }
  canVisitShop(){
    const s=this.scene,p=s.player;
    return !this.motion&&!!(s.quest?.memory.village.warung&&!s.quest.timer&&s.quest.target!=='rewind'&&
      !s.interaction.active&&!p.isDead&&!p.controller.hurt&&!p.controller.dodge&&
      (p.body.blocked.down||p.body.touching.down)&&s.checkpointFlags.some(f=>f.active));
  }
  visitShop(){
    if(!this.canVisitShop())return false;
    const s=this.scene,p=s.player,shop=s.quest.stations.find(a=>a.id==='warung');
    p.respawn(shop.x,shop.y-32);s.cameras.main.centerOn(p.x,s.levelHeight/2);
    s.hunt.protect(2600);this.syncLabel();s.saveProgress();
    this.notify('Warung Bu Ratih  ·  Tekan AKSI atau E. Kembali lewat Peta dan pilih bendera aktif.');
    return true;
  }
  canTravel(id){
    const s=this.scene,p=s.player;
    return !this.motion&&(this.world.state.bridgeOpen||s.checkpointFlags[id]?.x<this.span.left)&&s.checkpointFlags[id]?.active===true&&this.world.state.checkpoints.includes(id)&&
      !s.interaction.active&&!p.isDead&&!p.controller.hurt&&!p.controller.dodge&&
      (p.body.blocked.down||p.body.touching.down);
  }
  travel(id){
    if(!this.canTravel(id))return false;
    const s=this.scene,flag=s.checkpointFlags[id],p=s.player;
    this.world.reachCheckpoint(id);s.lastCheckpoint=flag;
    p.setCrouched(false);p.body.reset(flag.x,flag.y-32);p.setVelocity(0,0);p.visual.setPosition(p.x,p.y);
    p.controller.buffer=0;p.controller.coyote=0;
    s.cameras.main.centerOn(p.x,s.levelHeight/2);
    s.hunt?.protect(1500);this.syncLabel();s.saveProgress();this.notify('Kembali ke bendera '+(id+1)+'  ·  '+this.data.zones[this.zone].name);
    return true;
  }
  reset(){
    this.pages.forEach(p=>p.setVisible(true));
    this.remaining=0;this.toast.setVisible(false);this.refreshBridge();this.syncLabel();
  }
  finish(){for(const dot of this.dots)dot.setVisible(false);this.path.clear();this.toast.setVisible(false);}
}
