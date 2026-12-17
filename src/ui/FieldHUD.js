import Phaser from 'phaser';
import {change,prefs} from './Preferences.js';
import {icon,letter,set,gold,mint,sans} from './Ink.js';
import {nextStep,remaining,movementHint,showTools} from './MovementHUD.js';
import {NAMES} from '../survival/Supplies.js';
import {keyOf} from '../survival/FieldArt.js';
import Difficulty from '../utils/DifficultyManager.js';

const panelColor=0x0b1924;
export class FieldHUD {
  constructor(s){
    this.s=s;this.touch=s.touchControls.enabled;
    this.key=s.input.keyboard.addKey('B');
    this.root=s.add.container(0,0).setScrollFactor(0).setDepth(106);
    this.buttons={};
    this.buildHeader();
    this.buildDetails();
    this.buildTools();
    this.warning=this.message(480,92,'#ffd5aa');
    this.tip=this.message(480,445,'#fff0c8');
    this.condition=this.message(121,99,'#ffc899');
    this.effect=this.message(824,97,'#9cf2cf');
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
    return this.add(this.s.add.text(x,y,'',{fontFamily:sans,fontSize:'15px',fontStyle:'bold',
      color,backgroundColor:'#0a1924',padding:{x:11,y:7},align:'center'}).setOrigin(.5).setVisible(false));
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
    this.plate(this.root,15,13,198,59);
    this.hearts=Array.from({length:5},(_,i)=>this.add(icon(s,'heart',36+21*i,31,21,0xff786b)));
    this.line(131,31,'Status',14,'#e5decc','bold');
    this.more=this.add(icon(s,'right',194,31,16));
    this.line(28,54,'Stamina',13,'#d4e0d6');
    this.add(s.add.rectangle(91,54,108,7,0x37484e).setOrigin(0,.5));
    this.stamina=this.add(s.add.rectangle(91,54,108,7,mint).setOrigin(0,.5));
    this.button('details',114,42,198,59,()=>this.toggle());
    this.plate(this.root,223,13,393,59,0xb89660);
    this.add(s.add.circle(251,42,18,0x493926));
    this.arrow=this.add(icon(s,'arrow',251,42,24));
    this.destination=this.add(icon(s,'pin',251,42,25));
    const journalKey=s.quest&&!this.touch;
    if(journalKey)this.cap(289,30,'J');
    this.zone=this.line(journalKey?306:279,30,'',13,'#f6ca80','bold');
    this.objective=this.line(279,53,'',18,'#fff5de','bold');
    this.time=this.line(601,30,'',14,'#f6ca80','bold',1);
    if(s.quest){
      this.button('mission',419,42,393,59,()=>{
        if(s.interaction.active)s.exploration.notify('Lepaskan pegangan atau keluar dari pondok untuk membuka misi.');
        else s.quest.open('journal');
      });
    }else if(s.exploration)this.button('mission',419,42,393,59,()=>s.exploration.openMap());
    const nav=[['map','Peta','Tab',()=>s.exploration.openMap()],['pack','Tas','I',()=>s.pack.open()],['pause','Jeda','Esc',()=>s.openPauseMenu()]];
    nav.forEach(([id,name,key,open],i)=>{
      if(i!==2&&!s.exploration)return;
      const x=665+i*85;
      this.plate(this.root,x-39,13,78,59);
      this.add(icon(s,id,x-(this.touch?0:15),31,22));
      if(!this.touch)this.cap(x+15,31,key);
      this.line(x,55,name,15,'#fff1d8','bold',.5);
      this.button(id,x,42,78,59,open);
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
    const w=this.touch?110:149;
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
      if(i)this.add(s.add.rectangle(x,503,1,31,0x44535b),group);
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
    this.stamina.width=108*amount/100;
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
    set(this.zone,title+'   /   '+name,(step.seconds===null?600:503)-this.zone.x);
    set(this.objective,step.title,320);
    this.arrow.setVisible(!!step.direction).setScale(step.direction,1);
    this.destination.setVisible(!step.direction);
    const left=step.seconds;
    set(this.time,left===null?'':'Sisa '+remaining(left),105);
    if(this.urgent!==(left!==null&&left<=15)){
      this.urgent=left!==null&&left<=15;this.time.setColor(this.urgent?'#ff9480':'#f6ca80');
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
        set(labels.quick,NAMES[v.quick]+' ×'+v.bag[v.quick],this.touch?69:84);
      }
      if(q)set(labels.proof,'Bukti '+q.memory.file.links.length+'/3',this.touch?69:84);
    }
    const state=h.status.label;
    const warn=state==='DIKEJAR'?'Dikejar! Cari pondok atau gunakan umpan.':
      state==='SEMBUNYI'?'Berlindung di pondok':h.status.cue||(state==='TEGANG'?'Bahaya dekat. Bergeraklah pelan.':'');
    this.messageText(this.warning,warn,392);
    this.messageText(this.condition,this.compact&&v?(v.sanity<30?'Gelisah • Minum wedang':v.curse>=40?'Kutukan tinggi • Air ruwat':''):'',220);
    this.messageText(this.effect,s.pack?.effectText||'',240);
    if(exp){
      exp.toast.y=ready?470:516;
      if(exp.toast.visible&&exp.toast.height>70)exp.toast.setScale(70/exp.toast.height);
      else if(exp.toast.scaleX!==1)exp.toast.setScale(1);
    }
    const tip=movementHint(s);
    this.tip.y=ready?448:491;
    this.messageText(this.tip,tip,427);
  }
  finish(){this.root.setVisible(false);}
}
