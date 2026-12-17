import {prefs} from '../ui/Preferences.js';
import Phaser from 'phaser';
import {dialogue} from '../story/Dialogues.js';
import {clock,CODES,codeIndex} from '../story/Signal.js';
import AudioManager from '../utils/AudioManager.js';

export default class RadioScene extends Phaser.Scene {
  constructor(){super('RadioScene');}
  create({site}){
    this.scene.bringToTop();this.site=site;this.closing=false;this.covered=false;
    this.host=this.scene.get('GameScene');this.mission=this.host.quest;
    this.touch=this.host.touchControls.enabled;
    const memory=this.mission.memory;
    this.add.rectangle(480,270,960,540,0x04070d,.8).setInteractive();
    const box=(x,y,w,h,color,edge)=>{
      const r=this.add.rectangle(x,y,w,h,color);
      return edge?r.setStrokeStyle(1,edge):r;
    };
    const text=(x,y,v,size,color='#f1e4c6',font='Arial,sans-serif')=>this.add.text(x,y,v,{
      fontFamily:font,fontSize:size+'px',color
    }).setOrigin(0,.5);
    box(480,270,862,430,0x101820,0xb09059);
    box(186,270,246,402,0x19292f,0x3b5156);
    const picture=this.add.image(186,193,this.host.levelConfig.bgKey);
    picture.setCrop(Math.round(picture.width/2)-120,Math.round(picture.height/2)-120,240,240);
    box(186,193,240,240,0x091320).setAlpha(.32);
    for(let y=74;y<313;y+=4)box(186,y,240,1,0x09131d).setAlpha(.22);
    this.tuner=this.add.graphics();
    this.actor=this.add.image(186,205,'radio').setScale(7);
    box(186,333,214,1,0x987747);
    this.speaker=text(186,357,'',20,'#ffe3a0','Georgia,serif').setOrigin(.5);
    this.meter=this.add.graphics();
    this.replay=box(186,399,205,44,0x284c49,0x82c5b4).setInteractive({useHandCursor:true})
      .on('pointerdown',()=>this.knock());
    this.replayText=text(186,399,this.touch?'Dengar sandi':'Dengar sandi  [U]',15,'#b2f4d3').setOrigin(.5);
    text(186,443,'KANAL  04     •     KKN',12,'#99d3c7').setOrigin(.5);
    text(340,94,'SINYAL  /  PUTARAN '+String(memory.loops+1).padStart(2,'0')+'      '+(this.mission.timer?clock(memory):'HT 04'),13,'#95d9c2');
    const btn=box(836,95,104,38,0x202f34,0x54696a).setInteractive({useHandCursor:true});
    text(836,95,this.touch?'Tutup':'Esc   Tutup',14).setOrigin(.5);
    btn.on('pointerdown',()=>this.close());
    this.title=text(339,135,'',27,'#ffdb94','Georgia,serif');
    this.bodyText=text(340,166,'',17,'#e0e2d9').setOrigin(0).setWordWrapWidth(536).setLineSpacing(4);
    this.rows=[];
    for(let i=0;i<3;i++){
      const y=329+i*53;
      const bg=box(612,y,548,44,0x1c3035,0x435458).setInteractive({useHandCursor:true});
      const index=text(357,y,String(i+1),16,'#ffe1a2');
      const label=text(390,y,'',16);
      bg.on('pointerover',()=>this.select(i)).on('pointerdown',()=>this.pick(i));
      this.rows.push({bg,index,label});
    }
    this.feedback=text(340,467,'',13,'#b5c8c7');
    this.renderPage(site);
    this.input.keyboard.on('keydown',this.key,this);
    this.events.once('shutdown',()=>this.input.keyboard.off('keydown',this.key,this));
  }
  renderPage(site){
    this.site=site;
    const playCode=site==='tower'||site==='journal'&&this.mission.memory.heard&&!this.mission.memory.choice;
    this.replay.setVisible(playCode);this.replayText.setVisible(playCode);this.meter.setVisible(!playCode);
    if(playCode&&site==='tower')this.knock();
    else if(site==='gate')AudioManager.playTone(235,'triangle',.65,.14,.001,73);
    const page=this.page=dialogue(this.mission.memory,this.mission.level,site,this.host.session.world.state.survival.helped);
    if(site==='journal'&&this.mission.seals.active)page.text=this.mission.seals.hint;
    if(site==='journal'&&this.mission.canReturn()){
      page.options.unshift(['home','Kembali ke Dimas di awal desa']);
    }
    const actor=page.actor||(site==='dimas'?'dimas':'radio');
    this.actor.setTexture(actor);
    const fit=Math.min(205/this.actor.width,193/this.actor.height);
    this.actor.setScale(fit);
    this.intro=this.time.now;
    this.channel=actor==='radio';
    this.tweens.killTweensOf(this.actor);
    if(!prefs.steady)this.tweens.add({targets:this.actor,scale:{from:fit*.88,to:fit},duration:340,ease:'Cubic.easeOut'});
    this.feedback.setColor('#b5c8c7');
    this.title.setText(page.title);this.speaker.setText(page.name);
    this.bodyText.setText(page.text).setFontSize(17);
    while(this.bodyText.height>129&&parseInt(this.bodyText.style.fontSize)>14)this.bodyText.setFontSize(parseInt(this.bodyText.style.fontSize)-1);
    this.rows.forEach(({bg,index,label},i)=>{
      const choice=page.options[i];
      for(const o of [bg,index,label])o.setVisible(Boolean(choice));
      if(choice){label.setFontSize(16).setText(choice[1]);if(label.width>490)label.setFontSize(14);}
    });
    this.feedback.setText(this.touch?'Ketuk jawaban untuk memilih.':'Pilih 1–3 atau gunakan panah dan Enter.');
    this.select(0);
  }
  knock(){
    if(this.knocking||!this.replay.visible)return;
    this.knocking=true;
    const code=CODES[codeIndex(this.mission.memory)].split(' · ').map(Number);
    let offset=0;
    for(const n of code){
      for(let j=1;j<=n;j++){
        this.time.delayedCall(offset,()=>{
          this.replayText.setText('●  '.repeat(j).trim());
          AudioManager.playTone(490,'triangle',.14,.27,.001,170);
        });
        offset+=220;
      }
      this.time.delayedCall(offset+50,()=>this.replayText.setText('·'));
      offset+=420;
    }
    this.time.delayedCall(offset,()=>{
      this.knocking=false;this.replayText.setText(this.touch?'Dengar sandi':'Dengar sandi  [U]');
    });
  }
  select(i){
    if(!this.page.options[i])return;
    this.index=i;
    this.rows.forEach(({bg},n)=>bg.setFillStyle(n===i?0x2e4948:0x1c292f).setStrokeStyle(1,n===i?0xe9bb6d:0x405255));
  }
  pick(i){
    if(this.closing||this.covered||!this.page.options[i])return;
    const [value]=this.page.options[i];
    if(value==='close'){this.close();return;}
    if((this.site==='guide'&&value==='journal')||(this.site==='journal'&&value==='guide')){this.renderPage(value);return;}
    if(this.site==='verdict'&&(value!=='names'||this.mission.memory.file.links.length===3)){
      this.covered=true;this.scene.launch('CallScene',{choice:value});this.scene.pause();return;
    }
    const result=this.mission.act(this.site,value);
    if(result==='choice'){this.renderPage('naya');return;}
    if(result==='rescue'){this.renderPage('verdict');return;}
    if(result==='needClues'){
      this.covered=true;this.scene.launch('CaseScene',{radio:true});this.scene.pause();return;
    }
    if(result==='wrong'){
      const m=this.mission.memory;
      this.feedback.setText(this.site==='dimas'?'Dimas menggeleng. Catatanmu berbunyi   '+CODES[codeIndex(m)]:
        m.choice==='proof'?'Suara itu palsu. Ingat rekaman dari rumah tua.':'Suara itu palsu. Ingat cahaya di teras.').setColor('#ffb28f');
      AudioManager.playTone(170,'sine',.22,.12,.001,80);return;
    }
    if(result!=='invalid')this.close();
  }
  key(event){
    if(event.repeat||this.closing||this.covered)return;
    const k=event.code,n=this.page.options.length;
    if(k==='Escape'||k==='KeyJ')this.close();
    else if(k==='KeyU')this.knock();
    else if(k==='ArrowDown'||k==='KeyS')this.select((this.index+1)%n);
    else if(k==='ArrowUp'||k==='KeyW')this.select((this.index+n-1)%n);
    else if(k==='Enter'||k==='Space')this.pick(this.index);
    else if(/^Digit[123]$/.test(k))this.pick(+k.slice(-1)-1);
  }
  update(t){
    const motion=prefs.steady?0:t-this.intro;
    this.actor.y=198+Math.sin(motion/540)*(this.channel?3:1.7);
    const frame=this.tuner.clear();
    frame.lineStyle(2,0xffd186,.85);
    for(const dx of [-1,1])for(const dy of [-1,1]){
      const x=186+dx*108,y=193+dy*108;
      frame.lineBetween(x,y,x-dx*18,y).lineBetween(x,y,x,y-dy*18);
    }
    for(let i=0;i<4;i++)frame.fillStyle(0xbaf4cd,.92).fillRect(98+5*i,108-i*3,3,3+i*3);
    if(prefs.steady)t=0;
    this.meter.clear();
    for(let i=0;i<38;i++){
      const h=3+Math.abs(Math.sin(i*.73+t/312)*Math.cos(i*.46-t/231))*31;
      this.meter.fillStyle(i%9===0?0xe9b765:0x85d9bd).fillRect(92+i*5,400-h/2,3,h);
    }
  }
  close(){
    if(this.closing)return;
    this.closing=true;
    const s=this.host;
    s.player.controls.clear();s.interaction.lockout=280;s.input.keyboard.resetKeys();
    s.isPaused=false;s.touchControls.visible(true);s.saveProgress();
    this.scene.resume('GameScene');this.scene.stop();
  }
}
