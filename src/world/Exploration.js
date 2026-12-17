import {AreaManager} from './AreaManager.js';
import {doorPoint,ROOMS,drawRune} from './Secrets.js';
import { zoneIndex, bridgeRect } from './Geometry.js';
import { addSolid } from './WorldGeometry.js';
import AudioManager from '../utils/AudioManager.js';

export class Exploration {
  constructor(scene){
    this.scene=scene;
    this.data=scene.levelConfig.exploration;
    this.world=scene.session.world;
    this.areas=new AreaManager(scene.levelConfig,this.world);
    const s=scene;
    this.pages=this.data.pages.map(({x,y},i)=>{
      const page=s.add.container(x,y).setDepth(7);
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
    const b=bridgeRect(s.levelConfig);
    this.bridge=addSolid(s,b);
    this.deck=s.add.graphics().setDepth(3);
    const g=this.deck;
    g.fillStyle(0x2c2021).fillRect(b.left,b.top,b.w,b.h);
    for(let i=0;i<b.w;i+=13){
      const width=Math.min(12,b.w-i);
      g.fillStyle(0x99754b).fillRect(b.left+i,b.top,width,b.h-4);
      g.fillStyle(0xf1cf84).fillRect(b.left+i,b.top,width,3);
      g.fillStyle(0x563929).fillRect(b.left+i+2,b.top+5,2,2);
    }
    g.lineStyle(2,0xa18154);
    for(let i=0;i<b.w;i+=2){
      const v=b.top-24+Math.sin(i/b.w*Math.PI)*14;
      g.fillStyle(0xba9162).fillRect(b.left+i,v,2,2);
      if(i%16===0)g.lineBetween(b.left+i,v,b.left+i,b.top);
    }
    this.handle=s.add.graphics().setDepth(6);
    this.refreshBridge();
    this.door=doorPoint(s.levelConfig,s.currentLevel);
    this.portal=s.add.graphics().setDepth(4);
    this.zone=-1;
    this.hud=s.add.container(0,0).setDepth(104).setScrollFactor(0);
    const panel=s.add.rectangle(480,39,234,50,0x0d121a,.87).setStrokeStyle(1,0x947856);
    this.zoneText=s.add.text(480,28,'',{fontFamily:'Georgia,serif',fontSize:'16px',fontStyle:'bold',color:'#fff0c9'}).setOrigin(.5);
    this.status=s.add.text(480,49,'',{fontFamily:'Arial,sans-serif',fontSize:'11px',color:'#e2d2b1'}).setOrigin(.5);
    this.hud.add([panel,this.zoneText,this.status]);
    const touch=s.touchControls.enabled;
    const btn=s.add.rectangle(789,touch?38:29,102,touch?48:30,0x0d121a,.87).setStrokeStyle(1,0x947856).setInteractive({useHandCursor:true});
    this.hud.add([btn,s.add.text(789,touch?38:29,touch?'PETA':'PETA  [TAB]',{fontFamily:'Georgia,serif',fontSize:touch?'17px':'12px',color:'#f4d587'}).setOrigin(.5)]);
    btn.on('pointerdown',()=>this.openMap());
    btn.on('pointerover',()=>btn.setFillStyle(0x53422d,.96)).on('pointerout',()=>btn.setFillStyle(0x0d121a,.87));
    this.toast=s.add.text(480,447,'',{fontFamily:'Georgia,serif',fontSize:'15px',color:'#fff0c7',backgroundColor:'#101519',align:'center',wordWrap:{width:403},padding:{x:13,y:9}}).setOrigin(.5,0).setDepth(119).setScrollFactor(0).setVisible(false);
    this.syncLabel();
  }
  refreshBridge(){
    const open=this.world.state.bridgeOpen;
    this.bridge.body.enable=open;this.deck.setVisible(open);
    const g=this.handle,{x,y}=this.data.switch,d=open?1:-1;
    g.clear();g.fillStyle(0x1d171c).fillRect(x-14,y-11,28,11);g.fillStyle(0xba9162).fillRect(x-11,y-8,22,4);
    g.lineStyle(5,0x1d171c).lineBetween(x,y-9,x+d*10,y-27);
    g.lineStyle(2,0xefe29e).lineBetween(x,y-9,x+d*10,y-27);
    g.fillStyle(open?0x93e8bd:0xff8852).fillCircle(x+d*10,y-28,6);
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
    this.zoneText.setText(this.data.zones[this.zone].name);
    const modeLabel={replay:'Ulang Bab',gate:'Gerbang',plus:'Perjalanan+'}[s.session.variant]
      || (s.session.mode==='practice'?'Latihan':'Slot '+s.session.slot);
    this.status.setText(modeLabel+'   •   Catatan '+this.world.state.pages.length+'/3'+(s.quest?'':'   •   Posko →'));
  }
  notify(text){
    this.toast.setText(text).setVisible(true);
    this.remaining=4200;
  }
  update(delta){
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
    const s=this.scene,p=s.player,t=this.data.switch;
    if(grounded&&Math.abs(p.x-this.door.x)<35&&Math.abs(p.body.bottom-this.door.y)<6){
      const ready=this.world.state.pages.length>=2;
      s.interaction.offer(ready?'E / AKSI   '+ROOMS[s.currentLevel].name:'Pintu tersegel   ·   Catatan '+this.world.state.pages.length+'/2');
      if(ready&&input.actionPressed&&!s.isPaused){
        s.isPaused=true;s.touchControls.visible(false);s.saveProgress();
        s.scene.launch('SecretRoom');s.scene.setVisible(false);s.scene.pause();
      }
      return true;
    }
    if(!grounded||Math.abs(p.x-t.x)>42||Math.abs(p.body.bottom-t.y)>6)return false;
    const hasPage=this.world.state.pages.length>0;
    s.interaction.offer(this.world.state.bridgeOpen?'Jembatan terbuka':hasPage?'E / AKSI   Turunkan jembatan':'Cari satu catatan untuk membuka tuas');
    if(input.actionPressed&&hasPage&&this.world.openBridge()){
      this.refreshBridge();s.saveProgress();AudioManager.playJamu();
      this.notify('Jembatan terbuka. Ikuti jalur bawah ke kanan.');
    }
    return true;
  }
  openMap(){
    const s=this.scene;
    if(s.isPaused||s.isLevelCompleted||s.transitioning||s.player.isDead)return;
    s.isPaused=true;s.touchControls.visible(false);
    s.scene.launch('RouteMap');s.scene.pause();
  }
  canTravel(id){
    const s=this.scene,p=s.player;
    return s.checkpointFlags[id]?.active===true&&this.world.state.checkpoints.includes(id)&&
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
  finish(){this.hud.setVisible(false);this.toast.setVisible(false);}
}
