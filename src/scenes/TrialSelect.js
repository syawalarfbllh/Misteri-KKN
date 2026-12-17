import Phaser from "kkn:vendor/phaser-adapter.js";
import {IDS,BOOK} from "kkn:src/encounters/Trials.js";
import {Effigy} from "kkn:src/encounters/Effigy.js";
import {backdrop,button,label,mint,gold} from "kkn:src/encounters/Arena.js";
import AudioManager from "kkn:src/utils/AudioManager.js";
import DifficultyManager from "kkn:src/utils/DifficultyManager.js";
import {isTouch} from "kkn:src/ui/MobileShell.js";

export default class TrialSelect extends Phaser.Scene{
  constructor(){super('TrialSelect');}
  create(data={}){
    this.chosen=Math.max(0,IDS.indexOf(data.selected));this.closing=false;
    backdrop(this,3,.79);AudioManager.playMusic(this,'bgm_opening',true);
    const touch=isTouch(this);
    label(this,36,37,'Latihan Boss',29,gold,30,true).setOrigin(0,.5);
    label(this,39,75,'Coba setiap pertemuan tanpa mengubah slot cerita atau memakai bekal.',15).setOrigin(0,.5);
    this.back=button(this,843,51,162,touch?'Menu utama':'Menu   [Esc]',()=>this.leave());
    this.cards=IDS.map((key,i)=>{
      const x=183+297*i;
      const panel=this.add.rectangle(x,277,274,336,0x101a28,.92).setStrokeStyle(1,0x48505c).setDepth(2)
        .setInteractive({useHandCursor:true}).on('pointerover',()=>this.pick(i)).on('pointerdown',()=>this.launch(i));
      const face=new Effigy(this,key,x,235,1.49);
      label(this,x,136,'0'+(i+1)+'     /     '+BOOK[key].area.toUpperCase(),13,mint);
      label(this,x,342,BOOK[key].name,22,gold,30,true);
      label(this,x,382,['Merunduk dan menyelinap','Temukan gerakan palsu','Hindari serangan dan lari'][i],15);
      const btn=label(this,x,417,'Mulai   →',16,mint);
      return {panel,face,btn};
    });
    this.pick(this.chosen);
    label(this,480,490,'Kesulitan   '+DifficultyManager.label+(touch?'     •     Ketuk kartu untuk bermain':'     •     ←  →   Pilih     •     Enter   Mulai     •     1–3   Akses langsung'),15);
    this.input.keyboard.on('keydown',this.key,this);
    this.events.once('shutdown',()=>this.input.keyboard.off('keydown',this.key,this));
  }
  pick(i){
    this.chosen=(i+3)%3;
    this.cards.forEach(({panel,btn},j)=>{
      panel.setStrokeStyle(j===this.chosen?2:1,j===this.chosen?0xe9ba79:0x48505c);
      btn.setColor(j===this.chosen?gold:mint);
    });
  }
  key(e){
    if(e.repeat)return;
    if(e.code==='Escape')this.leave();
    if(e.code==='ArrowRight'||e.code==='KeyD')this.pick(this.chosen+1);
    if(e.code==='ArrowLeft'||e.code==='KeyA')this.pick(this.chosen-1);
    if(e.code==='Enter'||e.code==='Space')this.launch(this.chosen);
    if(/^Digit[123]$/.test(e.code))this.launch(+e.code.slice(-1)-1);
  }
  launch(i){
    if(this.closing)return;
    this.closing=true;AudioManager.playButtonClick();
    this.scene.start('TrialScene',{key:IDS[i],campaign:false});
  }
  leave(){
    if(this.closing)return;
    this.closing=true;this.scene.start('TitleScene');
  }
  update(time){
    for(const [i,c] of this.cards.entries())c.face.paint(time+i*600,true,0,i===this.chosen? .3:0);
  }
}
