import Phaser from "kkn:vendor/phaser-adapter.js";
import {bridgeRect,zoneIndex} from "kkn:src/world/Geometry.js";
import {LEVEL_CONFIGS} from "kkn:src/config/levels.js";

export default class RouteMap extends Phaser.Scene{
  constructor(){super('RouteMap');}
  create(){
    this.scene.bringToTop();
    this.parentGame=this.scene.get('GameScene');this.closing=false;
    const s=this.parentGame,exp=s.exploration,model=exp.data,world=s.session.world.state;
    const touch=s.touchControls.enabled;
    const text=(x,y,v,size,color='#ebdfc2',center=false)=>this.add.text(x,y,v,{
      fontFamily:'Georgia,serif',fontSize:size+'px',color
    }).setOrigin(center?.5:0,.5);
    const button=(x,y,w,label,active,fn)=>{
      const bg=this.add.rectangle(x,y,w,touch?38:31,active?0x293c39:0x181e24).setStrokeStyle(1,active?0x989368:0x34393c);
      const caption=text(x,y,label,touch?15:13,active?'#ffe39d':'#92928a',true);
      if(caption.width>w-10)caption.setScale((w-10)/caption.width);
      if(active)bg.setInteractive({useHandCursor:true}).on('pointerdown',fn)
        .on('pointerover',()=>bg.setFillStyle(0x48563e)).on('pointerout',()=>bg.setFillStyle(0x293c39));
    };
    this.add.rectangle(480,270,960,540,0x020609,.74).setInteractive();
    this.add.rectangle(480,270,890,498,0x10191f,.99).setStrokeStyle(1,0xb0985e);
    text(65,54,'Peta perjalanan',25,'#ffe0a2');
    text(272,56,s.levelConfig.title+'   /   '+world.pages.length+' dari 3 catatan',14);
    button(846,54,104,touch?'Tutup':'Tutup  [Tab]',true,()=>this.close());
    const px=x=>68+824*x/s.levelWidth,py=y=>122+(y-200)*.24;
    const g=this.add.graphics();
    model.zones.forEach((z,i)=>{
      const left=px(z.start),end=px(model.zones[i+1]?.start??s.levelWidth);
      g.fillStyle(i===exp.zone?0x243b3b:0x19262c).fillRect(left,83,end-left-1,111);
      const name=text((left+end)/2,99,world.zones.includes(i)||i===exp.zone?z.name:'? ? ?',13,i===exp.zone?'#ffe19c':'#afbab5',true);
      if(name.width>end-left-6)name.setScale((end-left-6)/name.width);
    });
    for(const b of s.geometry.floors){
      const X=px(b.left),Y=py(b.top),w=px(b.left+b.w)-X;
      g.fillStyle(0x415451).fillRect(X,Y,w,191-Y);g.fillStyle(0xdac085).fillRect(X,Y,w,2);
    }
    for(const b of s.geometry.ledges)g.fillStyle(0xc5ae79).fillRect(px(b.left),py(b.top),b.w*824/s.levelWidth,3);
    const br=bridgeRect(s.levelConfig);
    if(world.bridgeOpen)g.fillStyle(0xa4efcc).fillRect(px(br.left),py(br.top),br.w*824/s.levelWidth,4);
    if(s.pack){
      for(const zone of s.pack.layout.fog){
        g.fillStyle(0xdc6266,.85).fillRect(px(zone.left),py(zone.bottom)-6,px(zone.right)-px(zone.left),5);
      }
      for(const n of s.pack.layout.baskets){
        if(s.pack.state.sealed.includes(n.index))continue;
        const x=px(n.x),y=py(n.y)-10;
        g.fillStyle(0xff927a).fillTriangle(x-4,y,x,y-6,x+4,y).fillTriangle(x-4,y,x,y+6,x+4,y);
      }
    }
    const doorX=px(exp.door.x),doorY=py(exp.door.y)-8;
    g.lineStyle(2,0xd8b1ff).strokeRect(doorX-3,doorY-6,7,13);
    const t=model.switch;
    g.fillStyle(world.bridgeOpen?0x8ae6bd:0xf48963).fillCircle(px(t.x),py(t.y)-6,4);
    for(const [i,e] of model.pages.entries())if(!world.pages.includes(i))g.fillStyle(0xffd681).fillRect(px(e.x)-3,py(e.y)-1,6,8);
    for(const cp of s.checkpointFlags){
      const X=px(cp.x),Y=py(cp.y);
      g.fillStyle(cp.active?0x92d8ab:0x8b9698).fillRect(X,Y-14,2,14).fillTriangle(X,Y-14,X+9,Y-10,X,Y-6);
    }
    if(s.quest){
      for(const [i,point] of model.relays.entries()){
        const x=px(point.x),y=py(point.y)-6;
        g.fillStyle(i<world.relays?0x85ebc9:0xe6a659).fillRect(x-3,y-7,6,12);
      }
      text(632,55,'Segel   '+world.relays+' / 3',15,'#f2bc75');
    }
    if(s.quest?.needsObject){
      const u=px(s.quest.job.x),y=py(s.quest.objectY)-13;
      g.fillStyle(0x8ff7d4).fillCircle(u,y,6).fillStyle(0x182e34).fillCircle(u,y,3);
    }
    if(s.quest?.targetX!=null){
      const x=px(s.quest.targetX);
      g.fillStyle(0xffb86a).fillTriangle(x-6,115,x+6,115,x,124);
    }
    const me=px(s.player.x),my=py(s.player.body.bottom)-6;
    g.fillStyle(0x13232c).fillCircle(me,my,7).fillStyle(0x76efff).fillCircle(me,my,5);
    text(68,211,'●  Kamu',13,'#76efff');text(159,211,'■  Catatan',13,'#ffda88');
    text(267,211,world.bridgeOpen?'●  Jembatan terbuka':'●  Tuas jembatan',13,world.bridgeOpen?'#9ddfb2':'#ff9b78');
    text(430,211,world.secret?'□  Segel terbuka':world.pages.length>=2?'□  Ruang rahasia terbuka':'□  Pintu   ·   2 catatan',13,'#d8b1ff');
    text(649,211,'◆ Besek    ▬ Kabut merah',12,'#ff9981');
    if(s.quest)text(829,211,'○ Bukti',13,'#8ff7d4');
    text(67,244,'Catatan lapangan',19,'#ffe0a2');
    const rows=[];
    for(let i=0;i<3;i++){
      const y=278+i*43;
      g.fillStyle(0x304043).fillRect(68,y-19,824,1);
      rows.push([text(68,y,'',14),text(238,y,'',14).setWordWrapWidth(648)]);
    }
    const display=(level)=>{
      const info=LEVEL_CONFIGS[level].exploration,ids=level===s.currentLevel?world.pages:world.archive[level]??[];
      info.pages.forEach((p,i)=>{
        const found=ids.includes(i);
        rows[i][0].setText(found?p.title:'Belum ditemukan').setColor(found?'#ffd58c':'#909b9c');
        rows[i][1].setText(found?p.body:p.hint).setColor(found?'#ebe5d3':'#afc3bd');
      });
      heading.setText(LEVEL_CONFIGS[level].title);
    };
    const heading=text(266,245,'',12,'#b8c9bf');
    for(let i=1;i<=3;i++)button(602+114*(i-1),242,102,['Desa','Hutan','Candi'][i-1],
      i===s.currentLevel||Object.hasOwn(world.archive,i),()=>display(i));
    display(s.currentLevel);
    g.fillStyle(0x455655).fillRect(68,390,824,1);
    text(68,412,'Perjalanan cepat',18,'#ffe0a2');
    text(235,413,'Pilih bendera yang pernah disentuh saat kamu berdiri di tempat aman.',13,'#a6b8b5');
    for(const cp of s.checkpointFlags){
      const allowed=exp.canTravel(cp.id);
      const name=model.zones[zoneIndex(s.levelConfig,cp.x)].name;
      button(135+138*cp.id,451,132,(cp.id+1)+'  ·  '+(cp.active?name:'Belum aktif'),allowed,()=>this.travel(cp.id));
    }
    button(732,490,304,touch?'Kembali ke permainan':'Kembali ke permainan  [Esc]',true,()=>this.close());
    text(68,490,s.quest?'▼  '+s.quest.label+'     •     Titipan di bendera   '+world.survival.helped.length+'/3':'Catatan memberi poin tambahan. Tujuan utama tetap posko.',13,'#aabcb8');
    this.input.keyboard.on('keydown',this.onKey,this);
    this.events.once('shutdown',()=>this.input.keyboard.off('keydown',this.onKey,this));
  }
  onKey(e){
    if(e.repeat)return;
    if(e.code==='Tab'||e.code==='Escape'){e.preventDefault();this.close();}
    if(/^Digit[123456]$/.test(e.code))this.travel(Number(e.code.slice(-1))-1);
  }
  travel(id){if(!this.closing&&this.parentGame.exploration.travel(id))this.close();}
  close(){
    if(this.closing)return;
    this.closing=true;
    const s=this.parentGame;
    s.isPaused=false;s.touchControls.visible(true);s.player.controls.clear();
    s.input.keyboard.resetKeys();this.scene.resume('GameScene');this.scene.stop();
  }
}
