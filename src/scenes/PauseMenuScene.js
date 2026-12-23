import {planFor,directions} from "../ui/Guide.js";
import {hintKeys} from "../ui/Preferences.js";
import {CODES,codeIndex} from "../story/Signal.js";
import Phaser from "../../vendor/phaser-adapter.js";
import AudioManager from "../utils/AudioManager.js";
import Difficulty from "../utils/DifficultyManager.js";
import {GAME_MODES} from "../core/GameRules.js";
import {fit,icon,letter,sans,serif} from "../ui/Ink.js";
import {describe} from "../story/Signal.js";
import {remaining} from "../ui/MovementHUD.js";

export default class PauseMenuScene extends Phaser.Scene {
  constructor(){super('PauseMenuScene');}
  create(data={}){
    this.scene.bringToTop();
    this.returnScene=data.returnScene||'GameScene';
    this.host=this.scene.get(this.returnScene);
    this.touch=this.host.touchControls.enabled;
    this.busy=false;
    this.add.rectangle(480,270,960,540,0x030b15,.84).setInteractive();
    const g=this.add.graphics();
    g.fillStyle(0x0c1924,.98).fillRoundedRect(64,46,832,448,18);
    g.lineStyle(1,0xaa8d61).strokeRoundedRect(64,46,832,448,18);
    g.lineStyle(1,0x405056).lineBetween(474,87,474,453);
    this.group=this.add.container(0,0);
    this.draw(data.confirmRestart?'restart':'pause');
    this.input.keyboard.on('keydown',this.key,this);
    this.events.on('resume',this.wake,this);
    this.events.once('shutdown',()=>{
      this.input.keyboard.off('keydown',this.key,this);
      this.events.off('resume',this.wake,this);
    });
  }
  wake(){this.busy=false;this.input.keyboard.resetKeys();}
  draw(page,focus=0){
    this.group.removeAll(true);
    const add=o=>{this.group.add(o);return o;};
    const s=this.host,q=s.quest,exp=s.exploration;
    const editor=s.session.mode===GAME_MODES.EDITOR;
    const back=['Kembali','back',()=>this.draw('pause',2)];
    const rows={
      pause:[
        ['Lanjutkan','play',()=>this.resumeGame()],
        ['Cara bermain','guide',()=>this.openHelp()],
        ['Pengaturan','settings',()=>this.draw('settings')],
        ['Ulangi bab','route',()=>this.draw('restart')],
        [editor?'Kembali ke editor':s.session.mode==='practice'?'Menu utama':'Simpan dan keluar','back',()=>this.goTitle()]
      ],
      settings:[
        ['Kesulitan   ·   '+Difficulty.label,'steps',()=>{Difficulty.cycle();this.draw('settings');}],
        ['Musik dan suara','sound',()=>this.openAudio()],
        ['Tampilan dan kontrol','settings',()=>this.preferences()],
        back
      ],
      restart:[['Batal','back',()=>this.draw('pause',3)],['Ya, ulangi bab','route',()=>this.restartLevel()]]
    };
    this.page=page;this.items=rows[page];
    add(letter(this,107,106,{restart:'Ulangi bab?',pause:'Jeda',settings:'Pengaturan'}[page],33,'#ffe1a3','bold',0,serif));
    this.entries=this.items.map(([name,id,fn],i)=>{
      const y=177+i*60;
      const bg=add(this.add.rectangle(270,y,332,51,0x182b36).setInteractive({useHandCursor:true}));
      add(icon(this,id,132,y,21));
      add(letter(this,161,y,name,18,'#ffedd1','bold'));
      bg.on('pointerover',()=>this.select(i)).on('pointerdown',()=>{this.select(i);this.activate();});
      return bg;
    });
    this.select(focus);
    const label=page==='restart'?'KONFIRMASI':page==='settings'?'KESULITAN':q?'MISI '+planFor(q).number+' / '+planFor(q).total:'TUJUAN';
    add(letter(this,515,109,label,14,'#94d6bd','bold'));
    const title=page==='restart'?'Kembali ke awal bab':page==='settings'?Difficulty.label:s.fieldHUD.objective.text;
    add(fit(letter(this,515,158,title,23,'#ffdda0','bold',0,serif),340));
    const help=q?directions(q,this.touch?'AKSI':hintKeys('E'),CODES[codeIndex(q.memory)]).replace('Pilih “Putar waktu” di bawah','Buka MISI lalu pilih “Putar waktu”'):'Ikuti jalur ke kanan. Lompati jurang dan capai posko di ujung jalur.';
    const note=page==='restart'?'Skor dan koleksi yang kamu dapat di bab ini akan diulang. Bab sebelumnya tetap tersimpan.':
      page==='settings'?Difficulty.settings.desc+'. Jumlah nyawa baru berlaku saat mulai atau mengulang bab.':help;
    const body=add(this.add.text(515,197,note,{fontFamily:sans,fontSize:'17px',color:'#e3e8de',
      wordWrap:{width:332},lineSpacing:6}));
    body.setScale(Math.min(1,154/body.height));
    if(page==='pause'){
      const stat=q?.timer?'Waktu tersisa   '+remaining(Math.ceil(q.memory.remaining/1000)):'Skor   '+s.score;
      add(letter(this,515,378,stat,16,'#ffdda0','bold'));
      const detail=q?.side?'Opsional   •   '+q.side:exp?exp.modeLabel+'   •   '+exp.zoneName:'Uji editor';
      add(fit(letter(this,515,410,detail,16,'#b2dcca'),330));
    }
    if(!this.touch)add(letter(this,105,458,'↑ ↓   Pilih     Enter   Buka     Esc   Kembali',13,'#b9ccc7'));
  }
  select(i){
    this.index=i;this.entries.forEach((bg,n)=>bg.setFillStyle(n===i?0x375049:0x182b36)
      .setStrokeStyle(1,n===i?0xffda90:0x354650));
  }
  activate(){if(!this.busy){AudioManager.playButtonClick();this.items[this.index][2]();}}
  key(e){
    if(e.repeat||this.busy)return;
    const k=e.code,n=this.items.length;
    if(['Escape','KeyP'].includes(k)){
      if(this.page==='pause')this.resumeGame();else this.draw('pause',this.page==='restart'?3:2);
    }else if(k==='ArrowDown'||k==='ArrowUp')this.select((n+this.index+(k==='ArrowDown'?1:-1))%n);
    else if(k==='Enter'||k==='Space')this.activate();
    else if(this.page!=='restart'&&k==='KeyO')this.preferences();
    else if(this.page!=='restart'&&k==='KeyM')this.openAudio();
  }
  overlay(name,data){
    if(this.busy)return;
    this.busy=true;this.scene.pause();this.scene.launch(name,data);
  }
  openAudio(){this.overlay('AudioSettingsScene',{returnTo:'PauseMenuScene'});}
  preferences(){this.overlay('PreferencesScene',{returnTo:'PauseMenuScene'});}
  openHelp(){this.overlay('InstructionsScene',{mode:'pause',returnScene:this.returnScene});}
  resumeGame(){
    if(this.busy)return;
    this.busy=true;this.host.input.keyboard.resetKeys();this.host.player.controls.clear();
    this.scene.stop();this.scene.resume(this.returnScene);this.host.resumeGame();
  }
  restartLevel(){this.resumeGame();this.host.resetLevelProgress();}
  goTitle(){
    const s=this.host,editor=s.session.mode===GAME_MODES.EDITOR;
    s.saveProgress();this.scene.stop(this.returnScene);
    this.scene.start(editor?'LevelEditorScene':'TitleScene',editor?{level:s.currentLevel}:{});
  }
}
