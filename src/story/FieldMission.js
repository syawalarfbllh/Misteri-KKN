import {prefs} from "../ui/Preferences.js";
import {bookmark} from "./Journey.js";
import {SealRoute} from "./SealRoute.js";
import {JOBS,team,fromNotes,CARDS,OBJECT_CARD} from "./CaseFile.js";
import {icon} from "./Icons.js";
import Phaser from "../../vendor/phaser-adapter.js";
import {groundAt} from "../world/Geometry.js";
import {PLACES,objective,objectiveLabel,describe,rewind,runClock,choose} from "./Signal.js";
import DifficultyManager from "../utils/DifficultyManager.js";
import AudioManager from "../utils/AudioManager.js";

export class FieldMission {
  constructor(scene){
    this.scene=scene;this.level=scene.currentLevel;this.world=scene.session.world;
    this.key=scene.input.keyboard.addKey('J');
    this.stations=[];this.seals=new SealRoute(this);
    for(const [id,site] of Object.entries(PLACES)){
      if((site.level!==this.level&&id!=='warung')||id==='verdict')continue;
      const {x}=site,y=groundAt(scene.levelConfig,x).y;
      if(['warung','wiryo','laras','sari'].includes(id)){
        const sprite=scene.add.image(x,y+2,'kampung',id).setOrigin(.5,1).setDepth(5);
        const h=id==='warung'?123:83;
        sprite.setScale(h/sprite.height);
        const flag=scene.add.text(x,y-h-9,site.label,{fontFamily:'Arial,sans-serif',fontSize:'14px',color:'#ffda95',backgroundColor:'#10212c',padding:{x:7,y:4}}).setDepth(16).setOrigin(.5,1);
        this.stations.push({...site,id,x,y,flag,sprite,villager:true});
        continue;
      }
      if(id!=='dimas'){
        const stand=scene.add.graphics().setDepth(4);
        stand.fillStyle(0x392b27).fillRect(x-21,y-27,42,27);
        stand.fillStyle(0x9d6c3b).fillRect(x-22,y-28,44,5);
        stand.lineStyle(2,0x785336).lineBetween(x-18,y-22,x+18,y-2);
      }
      const sprite=scene.add.image(x,id==='dimas'?y:y-28,id==='dimas'?'dimas':'radio').setScale(2).setOrigin(.5,1).setDepth(6);
      const flag=scene.add.text(x,y-88,site.label+'  ◆',{fontSize:'14px',fontFamily:'Georgia, serif',
        color:'#ffda81',backgroundColor:'#101520',padding:{x:7,y:4}}).setOrigin(.5,1).setDepth(16);
      scene.tweens.add({targets:flag,y:y-93,duration:860,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
      this.stations.push({...site,id,x,y,flag,sprite});
    }
    this.job=JOBS[this.level-1];
    this.caseKey=scene.input.keyboard.addKey('K');
    const y=groundAt(scene.levelConfig,149).y;
    this.friend=this.level===1?this.stations[0].sprite:
      scene.add.image(149,y,this.job.id).setOrigin(.5,1).setScale(2).setDepth(6);
    this.friendLabel=scene.add.text(149,y-88,'',{fontFamily:'Arial,sans-serif',fontSize:'14px',
      color:'#91e4cd',backgroundColor:'#101c20',padding:{x:6,y:4}}).setDepth(16).setOrigin(.5,1);
    this.objectY=groundAt(scene.levelConfig,this.job.x).y;
    this.object=scene.add.container(this.job.x,this.objectY-29).setDepth(8);
    const token=scene.add.graphics();
    token.fillStyle(0x102528,.95).fillCircle(0,0,22).lineStyle(1.5,0x99fce4).strokeCircle(0,0,22);
    icon(token,CARDS[OBJECT_CARD[this.level-1]].icon,0,0,1.25);
    const note=scene.add.text(0,-42,this.job.object,{fontSize:'13px',fontFamily:'Arial,sans-serif',color:'#a0f4d3',backgroundColor:'#11222a',padding:{x:5,y:3}}).setOrigin(.5,1);
    note.setText('Opsional · '+this.job.object);
    this.object.add([token,note]);this.objectLabel=note;
    scene.tweens.add({targets:this.object,y:this.objectY-34,duration:900,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
    this.scanNotes();
    this.world.bus.on('world:collect',event=>{if(event.kind==='pages')this.scanNotes();});
    this.assisted=new Set();this.transmissions=new Set();this.previousGoal=0;this.persistence=0;this.refresh();
  }
  get memory(){return this.world.state.story;}
  get target(){
    const next=objective(this.memory,this.level);
    if(!this.world.state.bridgeOpen&&['wiryo','goal','gate','verdict'].includes(next))return 'bridge';
    return next;
  }
  get targetX(){return this.target==='bridge'?this.scene.levelConfig.exploration.switch.x:this.seals.active?this.seals.next.x:PLACES[this.target]?.x??(this.target==='goal'?this.scene.levelConfig.goalX:null);}
  get label(){return this.target==='bridge'?'Turunkan jembatan':this.seals.active?this.seals.label:objectiveLabel(this.memory,this.level);}
  get timer(){return this.level===1&&this.target==='tower';}
  get site(){return this.stations.find(a=>a.id===(this.target==='verdict'?'gate':this.target));}
  get party(){
    const w=this.world.state,f=w.story.file;
    const stamp=[...f.jobs,f.naya,...w.survival.helped,w.story.warned,w.story.rescued,w.story.choice].join('/');
    if(stamp!==this.stamp){this.cached=team(w.story,w.survival.helped);this.stamp=stamp;}
    return this.cached;
  }
  get local(){return this.memory.file.jobs[this.level-1];}
  get allowed(){return (this.level>1||this.memory.warned)&&!this.memory.file.end;}
  get needsObject(){return this.allowed&&['new','search'].includes(this.local);}
  scanNotes(){
    const w=this.world.state;
    if(fromNotes(w.story,this.level,w.pages,w.archive))this.supplement=true;
  }
  get side(){
    if(!this.allowed)return '';
    if(this.local==='new')return this.scene.player.x>310?this.job.object+(this.scene.player.x>this.job.x?' ←':' →'):(this.level===1?'Radio Dimas':this.job.name)+' di peti';
    if(this.local==='search')return this.job.object+(this.scene.player.x>this.job.x?' ←':' →');
    if(this.party[this.level-1].missing)return 'Titip bekal di bendera';
    return 'Regu terhubung';
  }
  nearby(){
    const p=this.scene.player;
    const near=(x,y)=>Math.abs(p.x-x)<=38&&Math.abs(p.body.bottom-y)<=6;
    if(!this.seals.active&&this.site&&near(this.site.x,this.site.y))return this.target;
    if(this.allowed&&this.local==='new'&&near(149,this.scene.levelConfig.groundY))return 'friend';
    if(this.needsObject&&near(this.job.x,this.objectY))return 'object';
    if(this.level===2&&this.memory.choice&&!this.memory.file.naya&&near(2265,this.stations.find(a=>a.id==='cabin').y))return 'naya';
    const person=this.stations.find(a=>a.villager&&this.memory.village[a.id]&&near(a.x,a.y));
    return person?.id||null;
  }
  onStation(){return this.seals.near()||this.stations.some(a=>Math.abs(this.scene.player.x-a.x)<52)||(this.needsObject&&Math.abs(this.scene.player.x-this.job.x)<46);}
  refresh(){
    this.seals.sync();
    const p=this.scene.player;
    for(const a of this.stations){
      a.flag.setVisible(!this.seals.active&&a===this.site&&!(Math.abs(p.x-a.x)<=38&&this.scene.interaction.prompt.visible));
      const cue=this.scene.interaction.prompt;
      const blocked=!prefs.guided&&cue.visible&&Math.abs(cue.x-a.flag.x)<(cue.displayWidth+a.flag.displayWidth)/2+7
        &&cue.y>a.flag.y-a.flag.displayHeight-6&&cue.y-cue.displayHeight<a.flag.y+6;
      if(a.villager){
        a.flag.setVisible(!prefs.guided&&!blocked&&(this.memory.village[a.id]||a===this.site)&&Math.abs(p.x-a.x)>38);
        continue;
      }
      if(this.target==='verdict'&&a.id==='gate')a.flag.setText('Keputusan  ◆');
      if(prefs.guided||blocked)a.flag.setVisible(false);
    }
    const ready=this.party[this.level-1].ready;
    const wait=this.local==='new';
    const atStart=this.level===1&&!this.memory.warned||wait;
    const atExit=!atStart&&ready;
    const person=this.party[this.level-1];
    const here=atStart||atExit||this.local==='search';
    // Schedule follows story milestones, not the wall clock. An ally at an
    // exit has already taken the other trail while Rangga was investigating.
    const fx=atStart?149:atExit?this.scene.levelConfig.goalX-79:this.scene.levelConfig.checkpoints[1].x+42;
    const fy=groundAt(this.scene.levelConfig,fx).y;
    if(this.level===1&&this.memory.warned&&atStart&&this.friend.texture.key!=='radio')this.friend.setTexture('radio').setScale(2);
    else if(this.level===1&&(!atStart||!this.memory.warned)&&this.friend.texture.key!=='dimas')this.friend.setTexture('dimas').setScale(2);
    this.friend.setVisible(here).setPosition(fx,fy).setFlipX(p.x<fx);
    const line=atStart?(this.level===1?'Radio Dimas':this.job.name)+'  ·  Opsional':atExit?this.job.name+'  •  Siap':person.wait;
    this.friendLabel.setVisible(this.allowed&&here&&Math.abs(p.x-fx)>38).setPosition(fx,fy-81);
    if(this.friendLabel.text!==line)this.friendLabel.setText(line);
    this.object.setVisible(this.needsObject);this.objectLabel.setVisible(Math.abs(p.x-this.job.x)>38);
    if(this.supplement&&this.scene.exploration.remaining<=0){
      this.supplement=false;this.scene.exploration.notify('Dua catatan melengkapi satu bukti. Buka BUKTI.');
    }
  }
  interact(input,grounded){
    if(grounded&&this.seals.interact(input))return true;
    const s=this.scene,site=this.nearby();
    if(!grounded||!site)return false;
    const label=site==='warung'?'Warung Bu Ratih':({friend:'Opsional · '+(this.level===1?'Radio Dimas':this.job.name),object:'Opsional · '+this.job.object,naya:'Opsional · Naya',dimas:'Bicara dengan Dimas',tower:'Gunakan radio',cabin:'Hubungi Naya',gate:'Kirim tanda',verdict:'Pilih akhir cerita'}[site]||PLACES[site].label);
    s.interaction.offer((s.touchControls.enabled?'AKSI':'E')+'   '+label);
    // Approach assistance never chooses a response or spends an item.
    const key=site+'-'+this.memory.loops;
    const required=this.target===site&&site!=='verdict';
    const crossed=required&&Math.abs(s.player.x-this.targetX)<14;
    if(input.actionPressed||(prefs.guided&&crossed&&!this.assisted.has(key))){
      if(required)this.assisted.add(key);
      this.open(site);
    }
    return true;
  }
  open(site){
    const s=this.scene;
    if(s.isPaused||s.isLevelCompleted||s.player.isDead||s.transitioning||s.interaction.active)return;
    if(!['journal','board'].includes(site)&&site!==this.nearby())return;
    s.isPaused=true;s.saveProgress();s.touchControls.visible(false);
    s.scene.launch(site==='board'?'CaseScene':['warung','wiryo','laras','sari'].includes(site)?'WarungScene':'RadioScene',{site});s.scene.pause();
  }
  update(dt){
    const s=this.scene,m=this.memory;
    if(s.isPaused||s.player.isDead||s.isLevelCompleted)return;
    if(Phaser.Input.Keyboard.JustDown(this.caseKey)){this.open('board');return;}
    if(Phaser.Input.Keyboard.JustDown(this.key)){this.open('journal');return;}
    this.broadcast();
    this.previousGoal=Math.max(0,this.previousGoal-dt);
    if(runClock(m,this.level,Math.min(dt,100))){this.rewindWorld(true);return;}
    if(this.timer){
      this.persistence+=dt;
      if(this.persistence>=5000){this.persistence=0;s.saveProgress();}
    }
    this.refresh();
  }
  broadcast(){
    const s=this.scene,x=s.player.x;
    if(s.exploration.remaining>0||s.player.hidden||this.memory.file.end)return;
    const level=this.level,person=this.party[level-1];
    const lines=[
      [this.seals.active&&x>5410&&x<5870,'seal',this.seals.spec.intro],
      [level===1&&this.target==='tower'&&x>1120&&x<1610,'radio','Bu Ratih  •  “Terus ke kanan, Ga. Radionya di bawah gardu kedua.”'],
      [level===2&&x>350&&x<1020,'forest','Sinta  •  “Kasetku jatuh, Ga. Untung Laras punya salinannya. Coba dengarkan.”'],
      [level===3&&x>460&&x<980,'temple',this.party[3].ready?'Naya  •  “Ujung tali merah ada di gerbang. Aku pegang yang satunya.”':'Radio  •  “Ga, pulang aja. Rangga sudah di sini sama aku.”'],
      [level===1&&this.seals.active&&x>4380&&x<4850,'village','Sinta  •  “Ga, aku temani Bayu cek jalan ke candi. Kami lewat hutan dulu, ya.”'],
      [level===2&&this.seals.active&&x>3370&&x<3900,'knock','Naya  •  “Di depanmu ada rumpun bambu. Tiru ketukanku di sana. Nanti kita ketemu di telaga.”'],
      [level===2&&this.seals.active&&x>7080&&x<7650,'rice','Dimas  •  “Naya baru lolos dari rumah tua. Yang dia pikirin malah nasi kita yang ketinggalan.”'],
      [level===3&&this.seals.active&&x>9670&&x<10350,'supper','Bu Ratih  •  “Ga, kalau sudah sampai posko, kabari Ibu. Nasinya sudah Ibu bungkus lagi.”'],
      [person.missing&&x>1000&&x<3600,'missing',person.name+' tidak menjawab. Tekan AKSI di bendera aktif untuk menitipkan bekal.'],
      [this.needsObject&&x>this.job.x-360&&x<this.job.x-80,'trace','Opsional · Periksa '+this.job.object.toLowerCase()+' di lingkaran hijau.'],
      [x>4370&&x<4890&&level!==3&&person.ready,'thanks',level===1?'Dimas  •  “Sentermu sudah kubetulkan. Ga, tadi waktu absen, kamu jawab berapa kali?”':'Sinta  •  “Ga, tarik napas. Kalau ada yang mengejar, ikuti suaraku.”'],
      [level===3&&x>4300&&x<4780,'gate',this.memory.choice==='proof'?'Naya  •  “Aku tunggu suara kasetnya, ya. Hati-hati di tangga candi.”':'Naya  •  “Aku tunggu sampai lampu terasnya nyala. Sedikit lagi, Ga.”']
    ];
    const row=lines.find(([ok,id])=>ok&&!this.transmissions.has(id));
    if(row){this.transmissions.add(row[1]);s.exploration.notify(row[2]);AudioManager.playTone(785,'sine',.12,.1,.001,575);}
  }
  permitGoal(){
    if(this.target==='goal'&&!this.seals.active)return true;
    if(this.previousGoal<=0){
      this.scene.exploration.notify(this.seals.active?this.seals.label+'  •  Ikuti panah di atas.':'Posko menunggu pesanmu. '+describe(this.memory,this.level));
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
    if(site==='verdict'&&s.session.variant!=='gate'&&(value!=='names'||this.memory.file.links.length===3))bookmark(this.world.snapshot());
    const result=choose(this.memory,this.level,site,value);
    if(['wrong','invalid','needClues'].includes(result))return result;
    s.session.bus.emit('story:choice',{site,value,result});
    if(result==='rewind')this.rewindWorld(false);
    else{
      if(result==='decided')this.memory.file.returned=[...this.world.state.survival.helped];
      this.scanNotes();
      if(['start','choice','warned'].includes(result))s.hunt.cooldown=0;
      const v=this.world.state.survival;
      const full=v.ward&&v.bag.rajah>=3;
      if(['away','keep'].includes(result)){
        if(v.ward)v.bag.rajah=Math.min(3,v.bag.rajah+1);else v.ward=true;
      }
      if(result==='quiet')v.curse=Math.max(0,v.curse-25);
      if(result==='share'||result==='truth')s.hunt.protect(2400);
      s.pack?.refresh();
      if(result==='choice'&&this.memory.choice==='guide')s.hunt.charge=100;
      s.exploration.notify({
        start:'Tanya Bu Ratih di warung beratap merah, setelah peti.',
        visit:'Ke radio gardu di kanan. Kamu punya 90 detik.',
        understood:['','Setel pemancar pertama agar Dimas bisa memberi kabar.','Hubungi Naya lewat radio di depan rumah tua.','Turunkan jembatan sebelum mencari pelita.'][this.level],
        remember:'Sandi tersimpan. Ketuk misi untuk memutar waktu.',
        warned:'Dimas menyusul Naya. Sekarang turunkan jembatan di kanan radio gardu.',
        search:this.job.object+' ada '+this.job.spot+'. Cari lingkaran hijau.',
        share:'Bukti tersimpan. '+this.job.gift,
        away:(full?'Rajah penuh. ':'Rajah diterima. ')+(this.party[this.level-1].missing?'Titipkan bekal di bendera untuk memulihkan kontak.':'Titipan menjaga kontak.'),
        keep:'Bukti tersimpan. '+(full?'Rajah penuh. ':'Rajah diterima. ')+'Periksa kontak regu di BUKTI.',
        quiet:'Radio ditutup. Kutukan berkurang. Naya pergi tanpa tali.',
        truth:'Naya akan membawa tali merah ke gerbang candi.',
        decided:'Keputusan tersimpan. Masuk ke posko di kanan.',
        choice:'Tanda untuk Naya tersimpan. Cari tuas di kanan rumah tua.',
        rescue:'Naya mengenalimu. Pilih cara pulang di gerbang.'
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
    s.exploration.notify(w.story.heard?'Pukul 17.56 lagi. Kamu masih ingat sandinya. Beri tahu Dimas sebelum dia pergi.':'Waktunya habis. Coba lagi ke radio gardu. Bendera yang aktif masih bisa dipakai.');
  }
  finish(){this.friendLabel.setVisible(false);this.object.setVisible(false);for(const a of this.stations)a.flag.setVisible(false);}
}
