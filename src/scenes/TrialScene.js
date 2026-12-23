import {prefs,hintKeys} from "../ui/Preferences.js";
import {bossMedal,medals} from "../story/Journey.js";
import Phaser from "../../vendor/phaser-adapter.js";
import {Trial,BOOK,FLOOR} from "../encounters/Trials.js";
import {Effigy} from "../encounters/Effigy.js";
import {Arena,label,button,mint,gold} from "../encounters/Arena.js";
import AudioManager from "../utils/AudioManager.js";
import DifficultyManager from "../utils/DifficultyManager.js";
import Player from "../entities/Player.js";
import {TouchControls} from "../ui/TouchControls.js";

const friends={forest:1,mirror:2,guardian:3};
const cue=(f,end,d=.24)=>AudioManager.playTone(f,'sine',d,.12,.001,end);
export default class TrialScene extends Phaser.Scene{
  constructor(){super('TrialScene');}
  create(data={}){
    this.scene.bringToTop();this.campaign=data.campaign===true;
    this.host=this.campaign?this.scene.get('GameScene'):null;
    const q=this.host?.quest,pending=q?.seals.trial;
    const key=pending?.key??data.key;
    const opt={difficulty:DifficultyManager.current,stage:pending?.stage||0,
      ally:q?.party[friends[key]].ready,curse:this.host?.pack.state.curse||0,
      seed:q?(q.memory.kit==='echo'?5:2)+(q.memory.choice==='proof'?3:0)+q.memory.loops:Math.floor(Math.random()*120)};
    opt.plus=this.host?.session.variant==='plus';
    this.startStage=opt.stage;this.badge=null;
    this.model=new Trial(key,opt);
    if(key==='guardian'&&q?.memory.trip.cleared.includes(5)){this.model.limit++;this.model.life++}this.screen='';this.closing=false;
    this.faded=false;this.watched=-1;this.lastMode='';
    this.player=new Player(this,405,FLOOR-29);
    this.touchControls=new TouchControls(this,this.player.controls);this.touch=this.touchControls.enabled;
    const surface=this.add.rectangle(1620,FLOOR+76,3240,152,0x000000,0);
    this.physics.add.existing(surface,true);
    this.physics.add.collider(this.player,surface);
    this.arena=new Arena(this);
    this.setupBounds(true);
    this.makeOverlay();this.draw();
    this.overlay('intro');
    this.input.keyboard.on('keydown',this.key,this);
    this.events.once('shutdown',()=>{
      this.input.keyboard.off('keydown',this.key,this);
      AudioManager.music.duck(1);
      if(this.faded)AudioManager.resumeMusic();
    });
    if(!this.campaign)AudioManager.playMusic(this,'bgm_level_'+BOOK[key].level,true);
  }
  setupBounds(restart){
    const escape=this.model.mode==='escape';
    this.physics.world.setBounds(escape?0:111,0,escape?3220:738,540);
    if(escape||restart)this.player.respawn(escape?122:405,FLOOR-29);
  }
  makeOverlay(){
    const bag=this.modal=[];
    const tile=(x,y,w,h,col,depth,alpha=1)=>{
      const r=this.add.rectangle(x,y,w,h,col,alpha).setDepth(depth).setScrollFactor(0);bag.push(r);return r;
    };
    const txt=(x,y,msg,size,col,serif=false)=>{
      const t=label(this,x,y,msg,size,col,59,serif);bag.push(t);return t;
    };
    tile(480,270,960,540,0x020610,45,.82).setInteractive();
    tile(480,270,828,410,0x101b28,46).setStrokeStyle(1.5,0xc6995e);
    tile(216,270,268,379,0x0a1420,47).setStrokeStyle(1,0x414e56);
    this.portrait=new Effigy(this,this.model.key,216,254,1.66);
    [this.portrait.mask,this.portrait.face,this.portrait.ring].forEach((g,i)=>{g.setDepth([50,52,49][i]).setScrollFactor(0);bag.push(g);});
    this.origin=txt(216,119,this.model.spec.area.toUpperCase(),15,mint);
    this.phase=txt(216,403,'',16,gold);
    this.modeTag=txt(615,105,'',14,mint);
    this.nameTag=txt(615,148,'',28,gold,true);
    this.flavor=txt(616,214,'',18,'#f5e6ca',true).setLineSpacing(4).setWordWrapWidth(488);
    this.tips=txt(615,311,'',17,'#d3e0df').setLineSpacing(4).setWordWrapWidth(470);
    this.extra=txt(615,376,'',14,mint).setWordWrapWidth(480);
    this.exit=button(this,478,425,192,'Keluar',()=>this.close(),62);
    this.start=button(this,728,425,252,'Mulai',()=>this.accept(),62,true);
    bag.push(this.exit.bg,this.exit.text,this.start.bg,this.start.text);
  }
  explain(){
    const t=this.model;
    if(t.mode==='escape')return 'Lari ke kanan sebelum kabut menyusulmu. Lompati akar di tanah dan tunduk di bawah bilah yang menggantung.';
    if(t.key==='forest')return 'Tahan TUNDUK saat mata terbuka. Saat ia tidur, dekati lonceng emas dan tekan AKSI. Bunyikan ketiganya satu per satu.';
    if(t.key==='guardian')return 'Jauhi bidang merah, lompati gelombang atau tunduk di bawah bilah. Saat rantai melemah, tekan AKSI di tiap lambang sesuai urutan.';
    return t.spec.rules;
  }
  overlay(which){
    AudioManager.music.duck(1);
    const t=this.model,s=t.spec,win=which==='won',fail=which==='lost',pause=which==='paused';
    this.screen=which;this.physics.world.pause();this.touchControls.visible(false);this.player.controls.clear();
    this.modal.forEach(o=>o.setVisible(true));this.arena.replay.show(false);
    if(pause){this.faded=true;AudioManager.pauseMusic();}
    const stage=Math.min(t.stage+1,s.stages);
    this.phase.setText('Fase '+stage+' dari '+s.stages);
    this.modeTag.setText((this.campaign?'CERITA':'LATIHAN')+'    /    '+DifficultyManager.label+'    /    '+(win?'SELESAI':fail?'COBA LAGI':pause?'JEDA':'AMBANG'));
    this.nameTag.setText(win?'Jalan terbuka':fail?'Fokusmu habis':s.name);
    let story=s.story;
    if(this.campaign&&this.host.quest.party[friends[t.key]].missing){
      story=t.key==='forest'?'Radio Sinta tak menjawab. Di jalan setapak ada pesan. “Penghuni mendengar langkahmu. Tiga lonceng akan menidurkannya.”':
        'Catatan Bayu tertinggal di tangga. “Peniru itu menghafal wajahmu, tapi selalu salah meniru satu gerakan.”';
    }
    const keys=this.touch?'AKSI, TUNDUK dan LOMPAT tersedia di layar.':'A / D   Bergerak     •     S   Tunduk     •     Spasi   Lompat     •     E   Aksi';
    this.flavor.setText(win?(this.campaign?(t.key==='forest'&&this.host.quest.party[1].missing?
      'Naya berbisik, “Di sampingku ada dua orang yang wajahnya persis sepertimu. Yang mana Rangga?”':s.ending):'Latihan selesai. '+t.hits+' kali terkena serangan dan '+t.retries+' kali mengulang fase.'):
      fail?'Kamu dapat mengulang fase ini. Fase sebelumnya tetap selesai dan nyawa perjalananmu aman.':
      pause?'Waktu berhenti selama jeda. Lanjutkan saat kamu sudah siap.':
      t.mode==='escape'?'Rantai terakhir putus! Kabut mulai menelan jalan di belakangmu.':story);
    this.tips.setText(win?(this.campaign?'Segel sudah terbuka. Lanjutkan perjalanan dari pilar.':'Pilih lawan lain atau ulangi latihan. Progres cerita tetap sama.'):this.explain());
    this.extra.setText(win?(this.campaign?(this.badge?'Lencana baru   •   '+this.badge:'Bendera dan segel tersimpan.'):'Waktu aktif   '+(t.total/1000).toFixed(1)+' detik'):
      t.ally&&!pause&&!fail&&t.mode!=='escape'?s.boon:hintKeys(keys));
    this.exit.text.setText(this.campaign?'Kembali ke pilar':'Daftar lawan');
    const action=win?(this.campaign?'Lanjutkan':'Ulangi'):fail?'Ulangi fase':pause||t.stage?'Lanjut':'Mulai';
    this.start.text.setText(action+(this.touch?'':'   [Enter]'));
    this.exit.show(!(win&&this.campaign));
    const x=win&&this.campaign?615:728;
    this.start.bg.setX(x);this.start.text.setX(x);
  }
  accept(){
    if(this.closing||this.screen==='play')return;
    const t=this.model;
    if(t.won){
      if(this.campaign)this.close();
      else{this.closing=true;this.scene.restart({key:t.key,campaign:false});}
      return;
    }
    if(t.failed){t.retry();this.setupBounds(true);}
    if(this.faded){this.faded=false;AudioManager.resumeMusic();}
    this.screen='play';this.modal.forEach(o=>o.setVisible(false));
    this.input.keyboard.resetKeys();this.player.controls.clear();
    this.touchControls.visible(true);this.physics.world.resume();
    AudioManager.playButtonClick();
  }
  key(e){
    if(e.repeat||this.closing)return;
    if(e.code==='Escape'||e.code==='KeyP'){
      if(this.screen==='play')this.pauseTrial();
      else if(this.screen==='paused')this.accept();
      else this.close();
    }else if(e.code==='KeyH')this.replay();
    else if(e.code==='Enter'&&this.screen!=='play')this.accept();
  }
  replay(){
    if(this.screen==='play'&&this.model.mode==='choose'){this.model.replay();this.watched=-1;}
  }
  pauseTrial(){if(!this.closing&&this.screen==='play')this.overlay('paused');}
  draw(){this.arena.draw(this.model,this.player);}
  update(time,delta){
    if(this.closing)return;
    const t=this.model,p=this.player;
    if(this.screen!=='play'){this.portrait.paint(time,true,t.stage);return;}
    AudioManager.music.duck(prefs.adaptive&&['warning','wake','listen','watch','impact'].includes(t.mode) ? .72:1);
    p.update(time,delta);
    const stage=t.stage,hit=t.hits,rune=t.stepIndex;
    t.tick(delta,{x:p.x,feet:p.body.bottom,ground:p.body.blocked.down||p.body.touching.down,
      duck:p.crouched,fast:p.motionState==='sprint'||p.controller.dodge>0,
      dodge:p.controller.dodge>0,act:p.controls.previous.actionPressed});
    if(hit!==t.hits){cue(195,50,.36);if(!prefs.steady)this.cameras.main.shake(100,.002);}
    if(t.failed){this.overlay('lost');return;}
    if(stage!==t.stage){
      if(this.campaign)this.host.quest.seals.advance(t.key,t.stage);
      if(t.won){
        const earned=this.campaign?bossMedal(t,this.startStage):[];
        this.badge=medals.find(row=>row[0]===earned[0])?.[1];
        AudioManager.playGoal();this.overlay('won');return;}
      this.setupBounds(false);
      this.watched=-1;AudioManager.playCoin();
      if(t.mode==='escape'){this.draw();this.overlay('escape');return;}
    }else if(rune<t.stepIndex)cue(550,916);
    if(t.mode==='watch'&&this.watched!==t.beat){
      this.watched=t.beat;cue([292,415,493,655][t.clones.ref[t.beat]],352,.17);
    }
    if(t.mode!==this.lastMode){
      if(['warning','wake'].includes(t.mode))cue(125,326,.60);
      if(['listen','impact'].includes(t.mode))cue(166,58,.42);
      if(['runes','sleep','choose'].includes(t.mode))cue(640,903,.20);
      this.lastMode=t.mode;
    }
    this.draw();
  }
  close(){
    if(this.closing)return;
    this.closing=true;
    if(this.faded){this.faded=false;AudioManager.resumeMusic();}
    this.input.keyboard.resetKeys();this.touchControls.visible(false);
    if(!this.campaign){this.scene.start('TrialSelect',{selected:this.model.key});return;}
    const s=this.host;
    s.player.controls.clear();s.isPaused=false;s.interaction.lockout=380;
    s.input.keyboard.resetKeys();s.hunt.protect(1800);s.touchControls.visible(true);
    s.saveProgress();
    s.exploration.notify(this.model.won?'Jalan terbuka. '+s.quest.label+'.':'Dekati pilar untuk melanjutkan fase '+(this.model.stage+1)+'.');
    this.scene.setVisible(true,'GameScene');this.scene.resume('GameScene');this.scene.stop();
  }
}
