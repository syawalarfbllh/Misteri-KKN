import Phaser from 'phaser';
import {isTouch} from '../ui/MobileShell.js';
import {prefs} from '../ui/Preferences.js';
import {letter,icon,fit,gold,serif} from '../ui/Ink.js';
import {cover} from '../ui/TitleArt.js';
import {titleAir} from '../world/Atmosphere.js';
import AudioManager from '../utils/AudioManager.js';
import Difficulty from '../utils/DifficultyManager.js';
import Save from '../utils/SaveManager.js';
import {storage} from '../core/Storage.js';
import {BUILD_VERSION} from '../core/GameRules.js';

const levels=['','Desa','Hutan','Candi'];
const targets={levelselect:'LevelSelectScene',trials:'TrialSelect',skinstore:'SkinStoreScene',editor:'LevelEditorScene'};
const subheads={more:'Pilihan bermain',settings:'Pengaturan',slots:'Pilih simpanan',confirm:'Mulai dari awal?'};
const sentence=v=>v[0]+v.slice(1).toLowerCase();
export default class TitleScene extends Phaser.Scene {
  constructor(){super('TitleScene');}
  create(data={}){
    this.transitioning=false;this.touch=isTouch(this);
    this.input.mouse?.disableContextMenu();
    AudioManager.playMusic(this,'bgm_opening',true);
    this.input.once('pointerdown',()=>AudioManager.unlockAudio());
    this.bg=this.add.image(0,0,'bg_level_1').setOrigin(0);
    this.cover=cover(this);this.air=titleAir(this);
    const ornament=this.add.graphics().setDepth(4);
    ornament.lineStyle(1,0xebc27b,.85).lineBetween(88,61,130,61).lineBetween(329,61,370,61);
    for(const x of [81,377]){
      ornament.fillStyle(0xf2c782).fillTriangle(x-5,61,x,57,x,65).fillTriangle(x+5,61,x,57,x,65);
    }
    const title=letter(this,230,61,'M I S T E R I',23,'#ffe2ae','bold',.5,serif).setDepth(4);
    const place=letter(this,229,204,'D E S A    A L A S    K E R A M A T',13,'#e4bc89','bold',.5,serif).setDepth(4);
    this.mark=[title,ornament,place,this.cover.mark];
    this.group=this.add.container(0,0).setDepth(5);
    this.foot=letter(this,56,509,'',13,'#bec3be').setDepth(5);
    letter(this,923,509,'v'+BUILD_VERSION,13,'#c1b9a9','normal',1).setDepth(5);
    this.render('home');
    this.events.on('resume',this.wake,this);
    this.input.keyboard.on('keydown',this.key,this);
    this.events.once('shutdown',()=>{
      this.input.keyboard.off('keydown',this.key,this);
      this.events.off('resume',this.wake,this);
    });
    if(data.journal){data.journal=false;this.time.delayedCall(40,()=>this.openArchive());}
  }
  wake(){this.input.keyboard.resetKeys();this.transitioning=false;}
  entries(page){
    const save=Save.load();
    const active='Slot '+Save.activeSlot;
    const location=s=>'Bab '+s.level+'  ·  '+levels[s.level];
    if(page==='home')return [
      save?['continue','Lanjutkan cerita','play',active+'   •   '+location(save)]:['start','Mulai cerita','play'],
      ['more','Pilihan bermain','route'],['instructions','Cara bermain','guide'],['settings','Pengaturan','settings']
    ];
    if(page==='settings')return [
      ['difficulty','Kesulitan','steps',sentence(Difficulty.label)],
      ['audio','Musik dan suara','sound'],
      ['options','Tampilan dan kontrol','settings']
    ];
    if(page==='slots')return Save.listSlots().map(({slot,save})=>['slot'+slot,'Slot '+slot+(slot===Save.activeSlot?'   •   aktif':''),'save',save?location(save):'Kosong']);
    if(page==='confirm')return [['cancel','Batal','back'],['replace','Hapus dan mulai','play']];
    const entries=[['slots','Pilih simpanan','save',active]];
    if(save)entries.push(['start','Mulai cerita baru','play']);
    entries.push(['levelselect','Latihan level','flag'],['trials','Latihan boss','boss'],
      ['archive','Jejak Pulang','star'],['skinstore','Toko pakaian','shirt']);
    if(!this.touch)entries.push(['editor','Editor level','settings']);
    return entries;
  }
  render(page,focus){
    this.page=page;
    const root=page==='home',confirm=page==='confirm';
    this.group.removeAll(true);
    const add=o=>{this.group.add(o);return o;};
    this.mark.forEach(o=>o.setVisible(root));
    this.backButton=null;
    if(!root){
      const back=add(this.add.rectangle(120,47,140,44,0x15212a,.94).setStrokeStyle(1,0x57605b));
      back.setInteractive({useHandCursor:true}).on('pointerdown',()=>this.back());
      this.backButton=back;
      add(icon(this,'back',73,47,21));
      add(letter(this,93,47,'Kembali',16));
      add(letter(this,54,106,subheads[page],32,'#ffe4ae','bold',0,serif));
      const detail={
        settings:'Atur tingkat tantangan dan cara kamu bermain.',
        more:'Pilih simpanan, berlatih, atau lihat koleksimu.',
        slots:'Pilih slot, lalu mulai atau lanjutkan cerita dari menu utama.',
        confirm:'Progres di slot '+Save.activeSlot+' akan terhapus. Dua slot lainnya tetap aman.'
      }[page];
      add(fit(letter(this,56,147,detail,16,'#e1e0d5'),476));
      if(confirm){
        const save=Save.load();
        add(letter(this,56,210,'Slot '+Save.activeSlot+'   •   Bab '+save.level+'   •   Skor '+save.score,19,'#ffb299','bold'));
      }
    }
    const rows=this.entries(page),width=root?340:428,x=56;
    this.menuEntries=rows.map(([action,label,picture,sub],i)=>{
      const main=root&&i===0,h=main?64:root?51:page==='more'?43:60;
      const y=root?(main?271:345+(i-1)*56):confirm?305+i*74:page==='more'?202+i*45:219+i*76;
      const panel=add(this.add.graphics());
      const glyph=add(icon(this,picture,x+32,y,main?26:23,main?0x231b15:gold));
      const text=add(fit(letter(this,x+61,y-(main&&sub?10:0),label,main?23:19,
        main?'#261b18':action==='replace'?'#ffb49e':'#f5ecd9',main?'bold':'normal'),width-(sub&&!main?243:110)));
      if(sub)add(fit(letter(this,main?x+61:x+width-42,y+(main?16:0),sub,main?14:15,main?'#5a3b26':'#ffdc9a','normal',main?0:1),main?250:145));
      add(icon(this,main?'arrow':'right',x+width-26,y,main?23:18,main?0x382319:0xc6b08b));
      const btn=add(this.add.rectangle(x+width/2,y,width,h,0,0).setInteractive({useHandCursor:true}));
      btn.on('pointerover',()=>this.setIndex(i)).on('pointerdown',()=>{this.setIndex(i);this.activate();});
      return {item:{action,label},label:btn,text,panel,glyph,x,y,width,h,main};
    });
    if(page==='settings')add(fit(letter(this,57,444,Difficulty.settings.desc,16,'#a3e3ce'),476));
    this.foot.setText(!storage.persistent?'Simpanan sementara  •  Penyimpanan browser diblokir':
      this.touch?'':root?'↑ ↓   Pilih      Enter   Buka':'↑ ↓   Pilih      Enter   Buka      Esc   Kembali');
    this.setIndex(Math.max(0,this.menuEntries.findIndex(r=>r.item.action===focus)));
  }
  setIndex(index){
    this.selectedIndex=index;
    this.menuEntries.forEach(({x,y,width:w,h,panel,main,text,item},i)=>{
      const on=i===index,top=y-h/2;
      panel.clear();
      if(main){
        panel.fillStyle(0x643624).fillRoundedRect(x,top+4,w,h,9);
        panel.fillStyle(on?0xffd88a:0xe3b16e).fillRoundedRect(x,top,w,h,9);
        panel.lineStyle(1.2,on?0xffefc2:0xf7cc85).strokeRoundedRect(x+4,top+4,w-8,h-8,6);
      }else{
        if(on)panel.fillStyle(0x384541,.94).fillRoundedRect(x,top,w,h,7).lineStyle(1,0xf4cc7c).strokeRoundedRect(x,top,w,h,7);
        else panel.fillStyle(0x12202a,.86).fillRoundedRect(x,top,w,h-1,7).lineStyle(1,0x5b6261,.54).strokeRoundedRect(x,top,w,h-1,7);
        text.setColor(item.action==='replace'?'#ffb49e':on?'#ffe09a':'#f3eddf');
      }
    });
  }
  key(e){
    if(this.transitioning||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
    const k=e.code;
    if(this.page!=='confirm'){
      if(k==='KeyO'){this.overlay('PreferencesScene');return;}
      if(k==='KeyA'){this.openArchive();return;}
      if(k==='KeyM'){this.overlay('AudioSettingsScene');return;}
    }
    if(k==='Escape'||k==='Backspace')this.back();
    else if(['ArrowUp','ArrowDown','KeyW','KeyS'].includes(k)){
      const n=this.menuEntries.length;
      this.setIndex((n+this.selectedIndex+(['ArrowUp','KeyW'].includes(k)?-1:1))%n);
      AudioManager.playButtonClick();
    }else if(k==='Enter'||k==='Space'||(['ArrowRight','ArrowLeft'].includes(k)&&this.menuEntries[this.selectedIndex].item.action==='difficulty'))this.activate();
  }
  back(){
    if(this.transitioning||this.page==='home')return;
    const prev=this.page==='confirm'?'start':this.page==='slots'?'slots':this.page;
    this.render(['confirm','slots'].includes(this.page)?'more':'home',prev);
  }
  openArchive(){this.overlay('ArchiveScene');}
  overlay(scene){
    if(this.transitioning)return;
    this.transitioning=true;this.scene.launch(scene,{returnTo:'TitleScene'});this.scene.pause();
  }
  activate(){
    if(this.transitioning)return;
    const action=this.menuEntries[this.selectedIndex].item.action;
    AudioManager.playButtonClick();
    if(Object.hasOwn(targets,action))return this.go(targets[action],action==='editor'?{level:1}:{});
    if(/^slot[123]$/.test(action)){Save.selectSlot(Number(action.at(-1)));return this.render('home');}
    switch(action){
      case 'start':return Save.hasSave()?this.render('confirm'):this.go('StoryScene');
      case 'replace':Save.clearSave();return this.go('StoryScene');
      case 'cancel':return this.back();
      case 'continue':{
        const save=Save.load();
        if(!save)return this.render('home');
        return this.go('GameScene',{level:save.level,score:save.levelStartScore,mode:'campaign',slot:Save.activeSlot,resume:save});
      }
      case 'archive':return this.openArchive();
      case 'instructions':return this.go('InstructionsScene',{returnTo:'TitleScene',mode:'menu'});
      case 'audio':return this.overlay('AudioSettingsScene');
      case 'options':return this.overlay('PreferencesScene');
      case 'difficulty':Difficulty.cycle();return this.render('settings','difficulty');
      case 'slots':return this.render('slots','slot'+Save.activeSlot);
      default:return this.render(action);
    }
  }
  go(key,data){
    this.transitioning=true;
    this.cameras.main.fade(190,0,0,0);
    this.time.delayedCall(205,()=>this.scene.start(key,data));
  }
  update(t){this.air(t,prefs);}
}
