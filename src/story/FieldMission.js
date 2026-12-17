import Phaser from 'phaser';
import {groundAt} from '../world/Geometry.js';
import {PLACES,objective,objectiveLabel,describe,clock,rewind,runClock,choose} from './Signal.js';
import DifficultyManager from '../utils/DifficultyManager.js';
import AudioManager from '../utils/AudioManager.js';

export class FieldMission {
  constructor(scene){
    this.scene=scene;this.level=scene.currentLevel;this.world=scene.session.world;
    this.key=scene.input.keyboard.addKey('J');
    this.stations=[];
    for(const [id,site] of Object.entries(PLACES)){
      if(site.level!==this.level)continue;
      const {x}=site,y=groundAt(scene.levelConfig,x).y;
      if(id!=='dimas'){
        const stand=scene.add.graphics().setDepth(4);
        stand.fillStyle(0x392b27).fillRect(x-21,y-27,42,27);
        stand.fillStyle(0x9d6c3b).fillRect(x-22,y-28,44,5);
        stand.lineStyle(2,0x785336).lineBetween(x-18,y-22,x+18,y-2);
      }
      scene.add.image(x,id==='dimas'?y:y-28,id==='dimas'?'dimas':'radio').setScale(2).setOrigin(.5,1).setDepth(6);
      const flag=scene.add.text(x,y-88,site.label+'  ◆',{fontSize:'14px',fontFamily:'Georgia, serif',
        color:'#ffda81',backgroundColor:'#101520',padding:{x:7,y:4}}).setOrigin(.5,1).setDepth(16);
      scene.tweens.add({targets:flag,y:y-93,duration:860,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
      this.stations.push({...site,id,x,y,flag});
    }
    this.box=scene.add.container(0,0).setScrollFactor(0).setDepth(107);
    const panel=scene.add.rectangle(545,85,360,34,0x111820,.94).setStrokeStyle(1,0xa28252);
    panel.setInteractive({useHandCursor:true}).on('pointerdown',()=>this.open('journal'));
    this.text=scene.add.text(545,85,'',{fontSize:'14px',fontFamily:'Georgia, serif',color:'#ffe1a2'}).setOrigin(.5);
    this.box.add([panel,this.text]);
    this.previousGoal=0;this.persistence=0;this.refresh();
  }
  get memory(){return this.world.state.story;}
  get target(){return objective(this.memory,this.level);}
  get targetX(){return PLACES[this.target]?.x??(this.target==='goal'?this.scene.levelConfig.goalX:null);}
  get label(){return objectiveLabel(this.memory,this.level);}
  get timer(){return this.level===1&&this.memory.kit&&!this.memory.warned;}
  get site(){return this.stations.find(a=>a.id===this.target);}
  onStation(){return this.stations.some(a=>Math.abs(this.scene.player.x-a.x)<52);}
  refresh(){
    const m=this.memory,x=this.targetX,p=this.scene.player;
    const prefix=this.timer?clock(m):'MISI';
    const direction=x===null?'':Math.abs(x-p.x)<=40?'◆':x<p.x?'←':'→';
    const value=prefix+'    '+direction+'  '+this.label+(this.scene.touchControls.enabled?'':'   [J]');
    if(this.text.text!==value)this.text.setText(value);
    this.text.setColor(this.timer&&m.remaining<16000?'#ffa88f':'#ffe1a2');
    for(const a of this.stations)a.flag.setVisible(a.id===this.target&&!(Math.abs(p.x-a.x)<=38&&this.scene.interaction.prompt.visible));
  }
  interact(input,grounded){
    const s=this.scene,p=s.player,a=this.site;
    if(!grounded||!a||Math.abs(p.x-a.x)>38||Math.abs(p.body.bottom-a.y)>5)return false;
    a.flag.setVisible(false);
    s.interaction.offer((s.touchControls.enabled?'AKSI':'E')+'   '+a.label);
    if(input.actionPressed)this.open(a.id);
    return true;
  }
  open(site){
    const s=this.scene;
    if(s.isPaused||s.isLevelCompleted||s.player.isDead||s.transitioning||s.interaction.active)return;
    if(site!=='journal'&&site!==this.target)return;
    s.isPaused=true;s.saveProgress();s.touchControls.visible(false);
    s.scene.launch('RadioScene',{site});s.scene.pause();
  }
  update(dt){
    const s=this.scene,m=this.memory;
    if(s.isPaused||s.player.isDead||s.isLevelCompleted)return;
    if(Phaser.Input.Keyboard.JustDown(this.key)){this.open('journal');return;}
    this.previousGoal=Math.max(0,this.previousGoal-dt);
    if(runClock(m,this.level,Math.min(dt,100))){this.rewindWorld(true);return;}
    if(this.timer){
      this.persistence+=dt;
      if(this.persistence>=5000){this.persistence=0;s.saveProgress();}
    }
    this.refresh();
  }
  permitGoal(){
    if(this.target==='goal')return true;
    if(this.previousGoal<=0){
      this.scene.exploration.notify('Posko menunggu pesanmu. '+describe(this.memory,this.level));
      this.previousGoal=5100;
    }
    return false;
  }
  canReturn(){
    const s=this.scene,p=s.player;
    return this.target==='dimas'&&p.x>320&&!s.interaction.active&&!p.isDead&&
      !p.controller.dodge&&!p.controller.hurt&&(p.body.blocked.down||p.body.touching.down);
  }
  act(site,value){
    const s=this.scene;
    if(site==='journal'&&value==='home'&&this.canReturn()){
      this.world.state.checkpoint=null;s.lastCheckpoint=null;
      s.player.respawn(s.spawnPoint.x,s.spawnPoint.y);
      s.cameras.main.centerOn(s.player.x,s.levelHeight/2);
      s.hunt.protect(1300);s.exploration.syncLabel();this.refresh();s.saveProgress();
      return 'home';
    }
    const result=choose(this.memory,this.level,site,value);
    if(result==='wrong'||result==='invalid')return result;
    s.session.bus.emit('story:choice',{site,value,result});
    if(result==='rewind')this.rewindWorld(false);
    else{
      s.hunt.cooldown=0;
      if(result==='choice'&&this.memory.choice==='guide')s.hunt.charge=100;
      s.exploration.notify({
        start:'Jam berputar. Temukan radio sebelum pukul 18.00.',
        remember:'Sandi tersimpan. Ketuk misi untuk memutar waktu.',
        warned:'Dimas berangkat menjemput Naya. Pergilah ke posko.',
        choice:this.memory.choice==='guide'?'Lampu teras menyala. Senter terisi penuh.':'Rekaman tersimpan. Ingat bunyi pita kaset.',
        rescue:'“Rangga, aku di posko. Cepat pulang!”'
      }[result]);
      this.refresh();s.saveProgress();
    }
    return result;
  }
  rewindWorld(expired){
    const s=this.scene,w=this.world.state;
    rewind(w.story);
    // Keep unique coins, score, evidence, flags and switches. Refresh supplies
    // and encounters but remember which ones have paid out this chapter.
    w.checkpoint=null;w.jamus=[];w.ghosts=[];s.lastCheckpoint=null;
    s.collectedJamus=0;s.jamuAuraTime=0;s.jamuAuraFx?.setVisible(false);
    s.auraBarBg?.setVisible(false);s.auraBarFill?.setVisible(false);
    s.comboMultiplier=1;s.comboTimer=0;s.comboText?.setVisible(false);
    for(const j of s.jamus.getChildren()){
      j.isCollected=false;j.enableBody(true,j.x,j.initialY,true,true);j.setAlpha(1);
    }
    for(const g of s.ghosts.getChildren()){
      g.setVisible(true).setActive(true);g.body.enable=true;g.resetPosition();
    }
    s.playerLives=DifficultyManager.settings.lives;s.updateHearts();s.updateHUD();
    s.interaction.reset();s.touchControls.clear();s.player.respawn(s.spawnPoint.x,s.spawnPoint.y);
    s.hunt.reset();s.pack?.rewind();s.cameras.main.centerOn(s.player.x,s.levelHeight/2);
    s.cameras.main.fadeIn(520,8,23,33);
    AudioManager.playTone(363,'sine',.74,.14,.001,86);
    this.refresh();s.saveProgress();
    s.session.bus.emit('story:loop',{loops:w.story.loops,expired});
    s.exploration.notify((expired?'Pukul 18.00. Waktu berulang.':'Waktu diputar kembali.')+'  •  Kutuk +18  •  Putaran '+(w.story.loops+1)+'\n'+
      (w.story.heard?'Sandi tetap ada di jurnal. Temui Dimas.':'Ke radio gardu. Bendera aktif masih bisa dipakai.'));
  }
  finish(){this.box.setVisible(false);for(const a of this.stations)a.flag.setVisible(false);}
}
