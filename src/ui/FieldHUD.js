import {discovered} from "../story/CaseFile.js";
import {paper} from "./Notebook.js";
import {hintKeys} from "./Preferences.js";
import {bearing} from "./Guide.js";
import Phaser from "../../vendor/phaser-adapter.js";
import {change,prefs} from "./Preferences.js";
import {icon,letter,set,gold,mint,sans} from "./Ink.js";
import {nextStep,remaining,movementHint,showTools} from "./MovementHUD.js";
import {NAMES} from "../survival/Supplies.js";
import {keyOf} from "../survival/FieldArt.js";
import Difficulty from "../utils/DifficultyManager.js";

const panelColor=0x151f1b;
export class FieldHUD {
  constructor(s){
    this.s=s;this.touch=s.touchControls.enabled;
    this.key=s.input.keyboard.addKey('B');
    this.root=s.add.container(0,0).setScrollFactor(0).setDepth(106);
    this.buttons={};
    this.buildHeader();
    this.buildDetails();
    this.buildTools();
    this.warning=this.message(480,112,'#ffd5aa');
    this.tip=this.message(480,445,'#fff0c8');
    this.condition=this.message(133,109,'#ffc899');
    this.effect=this.message(807,107,'#9cf2cf');
    if(s.quest){
      
      this.you=s.add.text(0,0,'Kamu',{fontFamily:sans,fontSize:'15px',fontStyle:'bold',color:'#abffed',backgroundColor:'#102731',padding:{x:8,y:3}}).setOrigin(.5,0).setDepth(18);
      this.marker=s.add.container(0,0).setDepth(18);
      const pin=s.add.graphics().fillStyle(0x1e1b18,.65).fillRect(-60,-15,122,35)
        .fillStyle(0xffcf6a).fillRect(-61,-17,122,34).fillTriangle(-10,16,10,16,0,28);
      this.markerText=letter(s,0,0,'',17,'#261e17','bold',.5);
      this.marker.add([pin,this.markerText]);
    }
    this.layout();this.update();
  }
  add(o,group=this.root){group.add(o);return o;}
  line(x,y,text,sz=15,color='#fff1d9',weight='normal',anchor=0,group){
    return this.add(letter(this.s,x,y,text,sz,color,weight,anchor),group);
  }
  plate(group,x,y,w,h,border=0x5e6669){
    const g=this.add(this.s.add.graphics(),group);
    g.fillStyle(0x030914,.52).fillRoundedRect(x,y+3,w,h,10);
    g.fillStyle(panelColor,.94).fillRoundedRect(x,y,w,h,10);
    g.lineStyle(1,border,.94).strokeRoundedRect(x,y,w,h,10);
    return g;
  }
  button(id,x,y,w,h,fn,group=this.root){
    const b=this.add(this.s.add.rectangle(x,y,w,h,0xf9dca3,0),group);
    // Phaser checks the child's scroll factor when hit-testing container buttons.
    b.setScrollFactor(0).setInteractive({useHandCursor:true})
      .on('pointerover',()=>b.setFillStyle(0xffda90,.12))
      .on('pointerout',()=>b.setFillStyle(0xffda90,0))
      .on('pointerdown',()=>{
        const s=this.s;
        if(s.isPaused||s.transitioning||s.isLevelCompleted||s.player.isDead||!group.visible||!this.root.visible)return;
        fn();
      });
    this.buttons[id]=b;
  }
  message(x,y,color){
    return this.add(this.s.add.text(x,y,'',{fontFamily:sans,fontSize:'17px',fontStyle:'bold',
      color,backgroundColor:'#161c19f5',padding:{x:11,y:7},align:'center'}).setOrigin(.5).setVisible(false));
  }
  messageText(node,text,maxWidth){
    node.setVisible(!!text);
    if(text)set(node,text,maxWidth);
  }
  cap(x,y,key,group){
    const w=key.length>1?28:18;
    const bg=this.add(this.s.add.graphics(),group);
    bg.fillStyle(0x21323d).fillRoundedRect(x-w/2,y-9,w,18,4);
    bg.lineStyle(1,0x6e848a).strokeRoundedRect(x-w/2,y-9,w,18,4);
    this.line(x,y,key,11,'#fff5d7','bold',.5,group);
  }
  buildHeader(){
    const s=this.s;
    const g=this.add(s.add.graphics());
    g.fillStyle(0x141c1a,.92).fillRoundedRect(14,13,177,60,5).fillRoundedRect(651,13,221,60,5);
    this.hearts=Array.from({length:5},(_,i)=>this.add(icon(s,'heart',35+23*i,32,24,0xff796a)));
    this.more=this.add(icon(s,'right',171,31,16));
    this.line(25,55,'Stamina',13,'#eee4ca','normal');
    this.add(s.add.rectangle(87,55,91,6,0x434c44).setOrigin(0,.5));
    this.stamina=this.add(s.add.rectangle(87,55,91,6,mint).setOrigin(0,.5));
    this.button('details',102,43,177,60,()=>this.toggle());
    g.fillStyle(0x18170f,.56).fillRect(216,17,415,70);
    this.add(paper(s,205,9,435,75));
    g.fillStyle(0xb9663c);
    this.add(s.add.rectangle(264,11,79,11,0xb39b68,.82).setAngle(-4));
    const seal=this.add(s.add.graphics());
    seal.fillStyle(0x9b3628).fillCircle(241,45,21).lineStyle(1,0x993c2e).strokeCircle(241,45,24);
    this.arrow=this.add(icon(s,'arrow',241,45,31,0xfff1cb));
    this.destination=this.add(icon(s,'pin',241,45,29,0xfff1cb));
    this.zone=this.line(278,29,'',15,'#8d3725','bold');
    this.objective=this.line(277,56,'',22,'#19251e','bold');
    this.time=this.line(619,29,'',16,'#453a2e','bold',1);
    if(s.quest){
      this.button('mission',422,45,434,74,()=>{
        if(s.interaction.active)s.exploration.notify('Lepaskan pegangan atau keluar dari pondok untuk membuka misi.');
        else s.quest.open('journal');
      });
    }else if(s.exploration)this.button('mission',422,45,434,74,()=>s.exploration.openMap());
    const nav=[['map','Peta','Tab',()=>s.exploration.openMap()],['pack','Tas','I',()=>s.pack.open()],['pause','Jeda','Esc',()=>s.openPauseMenu()]];
    nav.forEach(([id,name,key,open],i)=>{
      if(i!==2&&!s.exploration)return;
      const x=688+i*73;
      if(i&&s.exploration)g.fillStyle(0xe2d6b7,.24).fillRect(x-37,25,1,36);
      this.add(icon(s,id,x-(this.touch?0:14),31,23,0xffe9b7));
      if(!this.touch)this.line(x+13,32,key,12,'#e0d8c3','normal',.5);
      this.line(x,55,name,16,'#fff5df','bold',.5);
      this.button(id,x,42,72,59,open);
    });
  }
  buildDetails(){
    const group=this.details=this.add(this.s.add.container(0,0));
    const names=this.s.pack?['Kewarasan','Kutukan','Suara langkah','Catatan','Koin','Jamu','Skor','Kematian']:['Koin','Jamu','Skor','Kematian'];
    this.plate(group,15,79,222,22+names.length*23);
    this.numbers=names.map((name,i)=>{
      const y=101+23*i;
      this.line(30,y,name,15,'#e3e8e0','normal',0,group);
      return this.line(219,y,'',15,'#ffda92','bold',1,group);
    });
  }
  buildTools(){
    const s=this.s,group=this.tools=this.add(s.add.container(0,0));
    const total=s.quest?4:s.pack?3:2;
    const w=this.touch?108:150;
    const x0=480-w*total/2;
    this.plate(group,x0,477,total*w,51);
    this.toolLabels={};
    const defs=[
      ['flash','Senter','L',()=>s.hunt.toggleLamp()],
      ['radio','Umpan','C',()=>s.hunt.throwLure()],
      ['quick','Pakai','X',()=>s.pack.useQuick()],
      ['proof','Bukti','K',()=>{
        if(s.interaction.active)s.exploration.notify('Lepaskan pegangan atau keluar dari pondok sebelum memeriksa bukti.');
        else s.quest.open('board');
      }]
    ];
    defs.slice(0,total).forEach(([id,label,k,act],i)=>{
      const x=x0+i*w,pos=x+w/2;
      if(i)this.add(s.add.rectangle(x,503,1,31,0x596657),group);
      if(id==='quick')this.quickIcon=this.add(s.add.image(x+19,502,keyOf('wedang')).setScale(1.25),group);
      else this.add(icon(s,id==='proof'?'guide':id,x+19,502,22,i<2?gold:mint),group);
      const text=this.line(x+35,i<2?498:502,label,15,'#f7edd4','bold',0,group);
      this.toolLabels[id]=text;
      if(!this.touch)this.cap(x+w-18,502,k,group);
      if(i<2){
        this.add(s.add.rectangle(x+35,513,70,4,0x3c4d53).setOrigin(0,.5),group);
        this[id+'Bar']=this.add(s.add.rectangle(x+35,513,70,4,mint).setOrigin(0,.5),group);
      }
      this.button(id,pos,503,w-1,51,act,group);
    });
  }
  toggle(){change({compact:!prefs.compact});this.layout();}
  layout(){
    this.compact=prefs.compact;
    this.details.setVisible(!this.compact);
    this.more.rotation=this.compact?Math.PI/2:-Math.PI/2;
  }
  vitals(){
    const s=this.s,v=s.pack?.state,n=Difficulty.settings.lives;
    if(this.lives!==s.playerLives||n!==this.total){
      this.lives=s.playerLives;this.total=n;
      this.hearts.forEach((g,i)=>g.setVisible(i<n).setAlpha(i<this.lives?1:.22));
    }
    const amount=s.player.controller.stamina;
    this.stamina.width=91*amount/100;
    this.stamina.setFillStyle(amount<24?0xff996d:mint);
    if(!this.compact){
      const stats=[s.collectedCoins+'/'+s.totalCoins,s.collectedJamus+'/'+s.totalJamus,s.score,s.deathCount];
      if(v)stats.unshift(Math.floor(v.sanity)+'/100',Math.floor(v.curse)+'/100',s.hunt.status.noise+'%',s.session.world.state.pages.length+'/3');
      this.numbers.forEach((o,i)=>set(o,String(stats[i]),80));
    }
  }
  update(){
    if(Phaser.Input.Keyboard.JustDown(this.key))this.toggle();
    if(this.compact!==prefs.compact)this.layout();
    const s=this.s,p=s.player,h=s.hunt,q=s.quest,v=s.pack?.state,exp=s.exploration;
    this.vitals();
    const step=nextStep(q,p.x,s.levelConfig.goalX,!!exp);
    const name=exp?exp.zoneName:'Editor';
    const title=q?'MISI':exp?'LATIHAN':'UJI LEVEL';
    if(q){
      const r=bearing(q,p,this.touch,hintKeys('E')),dx=(q.targetX??p.x)-p.x;
      const {site,near}=r;
      step.title=r.title;step.direction=r.dir;
      const timer=step.seconds;
      set(this.zone,(this.touch?'Misi':'Misi [J]')+'   '+r.number+' / '+r.total,145);
      set(this.time,r.where+(timer!==null?'    '+remaining(timer):''),197);
      this.arrow.setRotation(0);
      // Keep traversal instructions clear, including longer touch prompts.
      const high=q.seals.active||q.target==='warung'?158:121;
      const hint=s.interaction.prompt;
      const overlap=site&&hint.visible&&Math.abs(site.x-hint.x)<hint.displayWidth/2+69
        &&site.y-high+39>hint.y-hint.displayHeight&&site.y-high-28<hint.y;
      this.marker.setVisible(!!site&&prefs.guided&&!near&&!overlap);
      if(this.marker.visible){
        this.marker.setPosition(site.x,site.y-high+(prefs.steady?0:Math.sin(s.time.now*.004)*3));
        set(this.markerText,r.spot,112);
      }
      this.navigation=r;
      this.you.setVisible(prefs.guided&&q.level===1&&!q.memory.kit&&p.x<114&&!p.isDead&&!p.hidden).setPosition(p.x,p.body.bottom+7);
      const pad=s.touchControls.pad;
      if(pad){
        let cue=near?'action':q.target==='dimas'&&dx?(dx<0?'left':'right'):'';
        if(p.x<220&&q.target!=='dimas'&&q.targetX>220)cue='space';
        if(s.interaction.active==='ledge'||s.interaction.active==='climb')cue='up';
        if(!prefs.guided)cue='';
        if(pad.dataset.cue!==cue)pad.dataset.cue=cue;
      }
    }else {
      if(exp&&!exp.world.state.bridgeOpen&&p.x>exp.span.left-675){
        step.title='Turunkan jembatan';step.direction=exp.nearLever()?0:Math.sign(exp.data.switch.x-p.x);
      }
      set(this.zone,title+'   /   '+name,(step.seconds===null?600:503)-this.zone.x);
    }
    set(this.objective,step.title,345);
    this.arrow.setVisible(!!step.direction).setScale(step.direction,1);
    this.destination.setVisible(!step.direction);
    const left=step.seconds;
    if(!q)set(this.time,'');
    if(this.urgent!==(left!==null&&left<=15)){
      this.urgent=left!==null&&left<=15;this.time.setColor(this.urgent?'#ad2113':'#453a2e');
    }
    const ready=showTools(s);
    this.tools.setVisible(ready);
    if(ready){
      const labels=this.toolLabels;
      set(labels.flash,h.light?'Nyala':'Senter');
      set(labels.radio,h.cooldown?'Siap '+Math.ceil(h.cooldown/1000)+' dtk':'Umpan',72);
      this.flashBar.width=70*h.charge/100;
      this.radioBar.width=70*(1-h.cooldown/(h.kit==='echo'?5200:8900));
      if(v){
        const key=keyOf(v.quick);
        if(this.quickIcon.texture.key!==key)this.quickIcon.setTexture(key);
        set(labels.quick,v.bag[v.quick]?NAMES[v.quick]+' ×'+v.bag[v.quick]:'Bekal',this.touch?66:80);
      }
      if(q)set(labels.proof,'Bukti '+discovered(q.memory).filter(Boolean).length+'/6',this.touch?66:80);
    }
    const state=h.status.label;
    let warn=state==='DIKEJAR'?'Dikejar! Cari pondok atau gunakan umpan.':
      state==='SEMBUNYI'?'Berlindung di pondok':h.status.cue||(state==='TEGANG'?'Bahaya dekat. Bergeraklah pelan.':'');
    // Give an interaction priority over non-urgent ambience.
    const busy=s.interaction.active||s.interaction.prompt.visible;
    if(busy&&state!=='DIKEJAR'&&state!=='SEMBUNYI')warn='';
    if(s.soundscape?.caption){
      const caption=s.soundscape.caption;
      if(busy||warn||this.details.visible)caption.setVisible(false);
      else caption.y=111;
    }
    this.messageText(this.warning,warn,392);
    this.messageText(this.condition,!busy&&!warn&&this.compact&&v?(v.sanity<30?'Gelisah • Minum wedang':v.curse>=40?'Kutukan tinggi • Air ruwat':''):'',220);
    this.messageText(this.effect,!busy&&!warn&&s.pack?.effectText||'',220);
    if(exp){
      exp.toast.y=ready?470:516;
      if(exp.toast.visible&&exp.toast.height>70)exp.toast.setScale(70/exp.toast.height);
      else if(exp.toast.scaleX!==1)exp.toast.setScale(1);
    }
    let tip=movementHint(s);
    if(busy){
      tip='';
      if(exp&&s.interaction.active)exp.toast.setVisible(false);
    }
    if(exp&&!exp.world.state.bridgeOpen&&Math.abs(p.x-exp.data.switch.x)<145){
      exp.toast.setVisible(false);exp.remaining=0;
    }
    if(exp?.toast.visible){
      if(tip&&(/lompat|Lompat|LOMPAT|patok jingga|jurang|tuas merah|kembali ke Dimas|putar waktu|terlewat/.test(tip))){
        exp.toast.setVisible(false);
      }else tip='';
    }
    const nav=this.navigation;
    if(!tip&&!exp?.toast.visible&&!busy&&prefs.guided&&nav&&!p.hidden&&!p.isDead){
      const key=nav.number+'|'+nav.title;
      if(key!==this.lastTask){this.lastTask=key;this.changed=s.time.now}
      if(s.time.now-this.changed<4400||nav.above||Math.abs((q.targetX??p.x)-p.x)<230)tip=nav.prompt;
    }
    this.tip.y=ready?448:490;
    this.messageText(this.tip,tip,427);
  }
  finish(){this.root.setVisible(false);this.marker?.setVisible(false);this.you?.setVisible(false);}
}
