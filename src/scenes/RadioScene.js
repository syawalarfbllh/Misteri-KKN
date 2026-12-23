import {page as journal,line as write,tab,prose,ink,rust,muted,face,type} from "../ui/Notebook.js";
import {bearing,directions} from "../ui/Guide.js";
import {letter,fit,serif,sans} from "../ui/Ink.js";
import {hintKeys} from "../ui/Preferences.js";
import {prefs} from "../ui/Preferences.js";
import Phaser from "../../vendor/phaser-adapter.js";
import {dialogue} from "../story/Dialogues.js";
import {clock,CODES,codeIndex} from "../story/Signal.js";
import AudioManager from "../utils/AudioManager.js";

export default class RadioScene extends Phaser.Scene {
  constructor(){super('RadioScene');}
  create({site}){
    this.scene.bringToTop();this.site=site;this.closing=false;this.covered=false;
    this.host=this.scene.get('GameScene');this.mission=this.host.quest;
    this.touch=this.host.touchControls.enabled;this.knocking=false;
    const memory=this.mission.memory;
    journal(this,345);
    this.add.rectangle(190,219,253,304,0x442e16,.19).setAngle(-2.4);
    this.add.rectangle(186,214,256,304,0xfffcf3).setAngle(-2.4);
    this.add.rectangle(185,188,235,235,0x27362f).setAngle(-2.4);
    this.actor=this.add.image(185,188,'radio').setAngle(-2.4);
    this.add.rectangle(175,66,101,25,0xb49d65,.78).setAngle(-10);
    this.speaker=write(this,186,335,'',23,ink,'bold',.5,228,face);
    this.meter=this.add.graphics();
    this.replay=this.add.rectangle(186,411,225,51,0x244837).setInteractive({useHandCursor:true})
      .on('pointerdown',()=>this.knock());
    this.replayText=write(this,186,411,this.touch?'Dengar sandi':'Dengar sandi  [U]',17,'#fff7d9','bold',.5);
    this.note=write(this,186,458,'',16,rust,'bold',.5);
    this.place=write(this,379,63,'',15,rust,'bold');
    tab(this,832,63,123,this.touch?'Tutup':'Tutup   Esc',()=>this.close(),false,39);
    this.title=write(this,378,115,'',27,ink,'bold',0,0,face);
    this.bodyText=this.add.text(379,149,'',{fontFamily:type,fontSize:'20px',lineSpacing:4,wordWrap:{width:514},color:ink});
    this.rows=[];
    for(let i=0;i<3;i++){
      const y=311+i*59;
      const bg=this.add.rectangle(636,y,516,51,0xe1d3ae).setInteractive({useHandCursor:true});
      const index=write(this,402,y,String(i+1),17,rust,'bold',.5);
      const label=write(this,431,y,'',18,ink,'bold');
      bg.on('pointerover',()=>this.select(i)).on('pointerdown',()=>this.pick(i));
      this.rows.push({bg,index,label});
    }
    this.feedback=write(this,379,481,'',16,muted);
    this.base=this.children.list.slice();
    this.road=[];
    this.renderPage(site);
    this.input.keyboard.on('keydown',this.key,this);
    this.events.once('shutdown',()=>this.input.keyboard.off('keydown',this.key,this));
  }
  createRoad(){
    const q=this.mission,s=this.host,touch=this.touch,action=touch?'AKSI':hintKeys('E'),m=q.memory;
    const r=bearing(q,s.player,touch,action);
    const code=CODES[codeIndex(m)];
    journal(this,351);
    write(this,64,67,'Bab '+q.level+'   /   '+r.chapter,22,ink,'bold',0,253,face);
    write(this,64,108,'Langkah '+r.number+' dari '+r.total,16,rust,'bold');
    for(let i=0;i<r.total;i++)this.add.rectangle(65+248/r.total*i,130,248/r.total-4,5,i<r.index?0x3b694c:i===r.index?0xa43720:0xc7b88f).setOrigin(0);
    const slot=(y,label,title,live)=>{
      write(this,67,y,label,15,live?rust:muted,'bold');
      const t=prose(this,67,y+16,title,238,60,live?21:18,live?ink:muted);
      if(live)t.setFontStyle('bold');
    };
    slot(168,r.index?'Sebelumnya':'Awal bab',r.rows[r.index-1]||['','Naya pergi ke rumah tua','Dimas menjemput Naya','Bertemu di gerbang'][q.level],false);
    this.add.rectangle(188,293,274,88,0xe7c87e,.55).setAngle(-.5);
    this.add.rectangle(50,293,5,87,0x9b3b27);
    slot(268,'Sekarang',r.title,true);
    slot(365,'Setelah ini',r.rows[r.index+1]||(q.level<3?'Lanjut ke bab berikutnya':'Pulang ke posko'),false);
    tab(this,187,463,254,touch?'Ringkasan cerita':'Ringkasan cerita    R',()=>this.renderPage('recap'));
    write(this,382,63,'Catatan Rangga',16,rust,'bold');
    write(this,893,63,'Waktu dijeda',15,muted,'normal',1);
    write(this,381,109,r.title,27,ink,'bold',0,513,face);
    prose(this,382,145,r.reason,508,89,19);
    write(this,382,245,r.where?'Cara ke sana     /     '+r.where:'Yang perlu dilakukan',16,rust,'bold');
    const route=directions(q,action,code);
    this.stepInfo=r.reason+'\n\n'+route;
    prose(this,382,266,route,509,121,19);
    const primary=q.target==='rewind'?'Putar waktu ke 17.56':q.canReturn()?'Kembali ke Dimas':'Lanjut bermain';
    const go=()=>{
      if(this.closing)return;
      if(q.target==='rewind')q.act('journal','rewind');
      else if(q.canReturn())q.act('journal','home');
      this.close();
    };
    tab(this,638,407,511,primary+(touch?'':'   [Enter]'),go,true,51,19);
    tab(this,502,468,238,touch?'Panduan bahaya':'Panduan bahaya   H',()=>this.renderPage('guide'));
    tab(this,766,468,254,touch?'Tutup':'Tutup    Esc',()=>this.close());
    this.roadGo=go;this.roadName=primary;this.stepTitle=r.title;
  }
  renderPage(site){
    for(const o of this.road)o.destroy();
    this.road=[];
    this.base.forEach(o=>o.setVisible(true));
    if(site==='journal'){
      this.site='journal';
      this.base.forEach(o=>o.setVisible(false));
      this.createRoad();
      this.road=this.children.list.filter(o=>!this.base.includes(o));
      return;
    }
    this.site=site;
    const playCode=site==='tower'||site==='journal'&&this.mission.memory.heard&&!this.mission.memory.choice;
    this.replay.setVisible(playCode);this.replayText.setVisible(playCode);this.meter.setVisible(!playCode);
    if(playCode&&site==='tower')this.knock();
    else if(site==='gate')AudioManager.playTone(235,'triangle',.65,.14,.001,73);
    const page=this.page=dialogue(this.mission.memory,this.mission.level,site,this.host.session.world.state.survival.helped);
    

    const actor=page.actor||(site==='dimas'?'dimas':'radio');
    const portrait=['rangga','naya','dimas','sinta','bayu'].includes(actor);
    if(site==='cabin'){
      this.base.forEach(o=>o.setVisible(false));
      const line=(x,y,str,size,col,weight='normal')=>letter(this,x,y,str,size,col,weight,0);
      this.add.rectangle(480,270,960,540,0x15211c).setInteractive();
      this.add.image(480,145,'siaran','selamat').setDisplaySize(885,290);
      this.add.rectangle(480,290,884,2,0xc7995b);
      line(41,317,'Naya di radio rumah tua',14,'#95e3c4','bold');
      line(40,352,page.title,27,'#ffdb94','bold');
      const prose=this.add.text(42,380,page.text,{fontFamily:sans,fontSize:'17px',color:'#ffefdc',wordWrap:{width:484},lineSpacing:4});
      while(prose.height>145&&parseInt(prose.style.fontSize)>14)prose.setFontSize(parseInt(prose.style.fontSize)-1);
      line(550,349,'Bagaimana Naya mengenalimu?',14,'#ffda91','bold');
      this.choices=[];
      page.options.forEach((option,i)=>{
        const y=402+68*i;
        const bg=this.add.rectangle(737,y,375,57,0x242d24).setStrokeStyle(1,0x547071).setInteractive({useHandCursor:true})
          .on('pointerover',()=>this.select(i)).on('pointerdown',()=>this.pick(i));
        this.choices.push(bg);
        const [title,benefit]=option[1].split('  •  ');
        line(564,y-1,String(i+1),16,'#93e2c7','bold');
        line(593,y-10,title,17,'#fff0da','bold');line(593,y+11,benefit,15,'#b7dbdc');
      });
      this.feedback.setText('Pilih satu tanda untuk dikenali di gerbang.');
      this.road=this.children.list.filter(o=>!this.base.includes(o));
      this.select(0);return;
    }
    if(portrait)this.actor.setTexture('prolog',actor);
    else this.actor.setTexture(actor);
    if(site==='dimas'&&this.mission.memory.heard)page.text+='\nSandi Naya   '+CODES[codeIndex(this.mission.memory)]+'.';
    if(site==='gate')page.text+='  '+(this.mission.memory.choice==='proof'?'Kalian memilih kaset.':'Kalian memilih lampu teras.');
    const zoom=portrait?235/this.actor.width:Math.min(164/this.actor.width,167/this.actor.height);
    this.place.setText(['guide','recap'].includes(site)?'Buku lapangan':site==='dimas'?'Di samping peti':site==='tower'?'Radio gardu':site==='gate'||site==='verdict'?'Gerbang candi':site==='object'?'Temuan regu':'Radio regu');
    this.note.setText(playCode?'Sandi   '+CODES[codeIndex(this.mission.memory)]:['recap','guide'].includes(site)?'Catatan KKN':'Dusun Wening');
    this.actor.setY(188);
    this.actor.setScale(zoom);
    this.intro=this.time.now;
    this.channel=actor==='radio';
    this.tweens.killTweensOf(this.actor);
    if(!prefs.steady)this.tweens.add({targets:this.actor,alpha:{from:.56,to:1},duration:340,ease:'Cubic.easeOut'});
    this.feedback.setColor(muted).setScale(1);
    this.title.setText(page.title).setScale(1);fit(this.title,514);this.speaker.setText(page.name);fit(this.speaker,228);
    this.bodyText.setText(page.text).setScale(1);
    const free=page.options.length===2?179:122;
    this.bodyText.setFontSize(20);
    while(this.bodyText.height>free&&parseInt(this.bodyText.style.fontSize)>15)this.bodyText.setFontSize(parseInt(this.bodyText.style.fontSize)-1);
    this.bodyText.setScale(Math.min(1,free/this.bodyText.height));
    this.rows.forEach(({bg,index,label},i)=>{
      for(const t of [bg,index,label])t.y=429-59*(page.options.length-1-i);
      const choice=page.options[i];
      for(const o of [bg,index,label])o.setVisible(Boolean(choice));
      if(choice){label.setFontSize(18).setText(choice[1]);fit(label,450);}
    });
    this.feedback.setText(site==='dimas'&&!this.mission.memory.kit?'Pilih satu. Keduanya bisa dipakai untuk mencari Naya.':this.touch?'Ketuk jawaban untuk memilih.':'Pilih 1–'+page.options.length+' atau gunakan panah dan Enter.');
    fit(this.feedback,516);this.select(0);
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
    if(this.site==='cabin'){this.choices.forEach((bg,n)=>bg.setFillStyle(i===n?0x385c43:0x292d26).setStrokeStyle(1,i===n?0xffce85:0x547071));return}
    this.rows.forEach(({bg,label,index},n)=>{
      bg.setFillStyle(n===i?0x234637:0xe6d9b8).setStrokeStyle(1,n===i?0x1e402e:0xb39e76);
      label.setColor(n===i?'#fff7e3':ink);index.setColor(n===i?'#ffdc8d':rust);
    });
  }
  pick(i){
    if(this.closing||this.covered||!this.page.options[i])return;
    const [value]=this.page.options[i];
    if(value==='close'){this.close();return;}
    if((['guide','recap'].includes(this.site)&&value==='journal')||(this.site==='journal'&&value==='guide')){this.renderPage(value);return;}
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
        m.choice==='proof'?'Suara itu palsu. Ingat rekaman dari rumah tua.':'Suara itu palsu. Ingat cahaya di teras.').setColor(rust);
      AudioManager.playTone(170,'sine',.22,.12,.001,80);return;
    }
    if(result==='remember'){this.renderPage('journal');return}
    if(result!=='invalid')this.close();
  }
  key(event){
    if(event.repeat||this.closing||this.covered)return;
    const k=event.code;
    if(this.site==='journal'){
      if(k==='KeyR'){this.renderPage('recap');return;}
      if(k==='KeyH'){this.renderPage('guide');return;}
      if(k==='Escape'||k==='KeyJ')this.close();
      else if(k==='Enter'||k==='Space')this.roadGo();
      return;
    }
    const n=this.page.options.length;
    if(k==='Escape'||k==='KeyJ')this.close();
    else if(k==='KeyU')this.knock();
    else if(k==='ArrowDown'||k==='KeyS')this.select((this.index+1)%n);
    else if(k==='ArrowUp'||k==='KeyW')this.select((this.index+n-1)%n);
    else if(k==='Enter'||k==='Space')this.pick(this.index);
    else if(/^Digit[123]$/.test(k))this.pick(+k.slice(-1)-1);
  }
  update(t){
    if(this.site==='journal'||this.site==='cabin')return;
    if(!this.meter.visible)return;
    const meter=this.meter.clear();
    const moving=this.channel&&!prefs.steady;
    for(let i=0;i<32;i++){
      const h=moving?3+Math.abs(Math.sin(i*.67+t/320)*Math.cos(i*.37-t/220))*25:2;
      meter.fillStyle(moving?0x42644d:0xa59979,.85).fillRect(92+i*6,409-h/2,4,h);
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
