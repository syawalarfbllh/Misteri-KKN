import {titleAir} from '../world/Atmosphere.js';
import {prefs} from '../ui/Preferences.js';
import {readArchive} from '../story/Archive.js';
import {isTouch} from '../ui/MobileShell.js';
// ============================================================
// FILE: src/scenes/TitleScene.js
// Menu Utama bergaya RPG klasik:
// - Layout rata-kiri dengan penanda selektor (panah)
// - Navigasi papan tuntas: panah atas/bawah atau W/S, Enter/Spasi memilih
// - Tipografi serif, palet kalem (parchment & emas pudar)
// - Responsif penuh: mengikuti ukuran jendela (Scale.RESIZE)
// ============================================================
import Phaser from 'phaser';
import AudioManager from '../utils/AudioManager.js';
import DifficultyManager from '../utils/DifficultyManager.js';
import SaveManager from '../utils/SaveManager.js';
import { BUILD_VERSION } from '../core/GameRules.js';
import { storage } from '../core/Storage.js';

/** Item menu dibangun dinamis — LANJUTKAN hanya muncul bila ada save */
function buildMenuItems() {
  const items = [
    { label: 'MULAI PETUALANGAN', action: 'start' }
  ];
  if (SaveManager.hasSave()) {
    items.push({
      label: 'LANJUTKAN PERJALANAN',
      action: 'continue',
      summary: SaveManager.getSummaryText()
    });
  }
  const totalStars = SaveManager.getTotalStars();
  items.push(
    {
      label: totalStars.earned > 0
        ? `LATIHAN LEVEL (${totalStars.earned}/${totalStars.max} ★)`
        : 'LATIHAN LEVEL',
      action: 'levelselect'
    },
    { label: 'LATIHAN BOSS', action: 'trials' },
    { label: 'TOKO SKIN', action: 'skinstore' },
    { label: 'PETUNJUK PERMAINAN', action: 'instructions' },
    { label: 'PENGATURAN SUARA', action: 'audio' },
    { label: 'TINGKAT KESULITAN: ' + DifficultyManager.label, action: 'difficulty' },
    { label: `SLOT CERITA: ${SaveManager.activeSlot}/3`, action: 'slot' },
    { label: 'LEVEL EDITOR', action: 'editor' },
    { label: 'KELUAR', action: 'exit' }
  );
  return isTouch()?items.filter(item=>item.action!=='editor'&&item.action!=='exit'):items;
}

let MENU_ITEMS = buildMenuItems();

// Palet warna kalem bergaya RPG
const C = {
  text: '#d8d0ba',        // parchment
  textDim: '#8a8574',     // parchment redup
  accent: '#e3c87f',      // emas pudar
  accentSoft: '#b39b62',
  danger: '#c96a5a',      // merah bata kalem
  overlay: 0x05070a
};

export default class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  create(data={}) {
    // Bangun ulang menu tiap masuk scene — daftar LANJUTKAN mengikuti ada/tidaknya save
    MENU_ITEMS = buildMenuItems();
    this.selectedIndex = 0;
    this.transitioning = false;
    this.modalOpen = false;
    this.menuEntries = [];

    this.input.mouse.disableContextMenu();

    // Musik pembuka tetap sama
    AudioManager.playMusic(this, 'bgm_opening', true);
    this.input.once('pointerdown', () => AudioManager.unlockAudio(this));

    // Latar
    const bgKey = 'bg_level_1';
    this.bg = this.add.image(0, 0, bgKey).setOrigin(0, 0);

    // Lapisan pencahayaan (digambar ulang saat resize)
    const fade = document.createElement('canvas');
    fade.width=960;fade.height=540;
    const ctx=fade.getContext('2d'),grad=ctx.createLinearGradient(0,0,760,0);
    grad.addColorStop(0,'rgba(7,12,23,.97)');grad.addColorStop(.46,'rgba(14,17,26,.86)');
    grad.addColorStop(.78,'rgba(22,14,29,.36)');grad.addColorStop(1,'rgba(6,12,23,.03)');
    ctx.fillStyle=grad;ctx.fillRect(0,0,960,540);
    const dark=ctx.createLinearGradient(0,350,0,540);
    dark.addColorStop(0,'rgba(4,8,14,0)');dark.addColorStop(1,'rgba(4,8,14,.72)');
    ctx.fillStyle=dark;ctx.fillRect(0,0,960,540);
    if(!this.textures.exists('title-fade'))this.textures.addCanvas('title-fade',fade);
    this.air=titleAir(this);
    this.shade=this.add.image(0,0,'title-fade').setOrigin(0).setDepth(1);

    // Blok judul (kiri atas)
    this.titleTop = this.add.text(0, 0, '', {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: '20px',
      color: C.accentSoft,
      letterSpacing: 6
    }).setDepth(3);

    this.titleMain = this.add.text(0, 0, '', {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: '72px',
      fontStyle: 'bold',
      color: C.text,
      stroke: '#000000',
      strokeThickness: 5,
      shadow: { offsetX: 3, offsetY: 4, color: '#000000', fill: true }
    }).setDepth(3);

    this.titleSub = this.add.text(0, 0, '', {
      fontFamily: 'Georgia, serif',
      fontSize: '16px',
      color: C.textDim,
      letterSpacing: 3
    }).setDepth(3);

    // Garis aksen di bawah judul
    this.ruleLine = this.add.graphics().setDepth(3);

    // Daftar menu
    MENU_ITEMS.forEach((item, i) => {
      const marker = this.add.text(0, 0, '', {
        fontFamily: 'Georgia, serif',
        fontSize: '22px',
        color: C.accent
      }).setDepth(4);

      const label = this.add.text(0, 0, item.label, {
        fontFamily: 'Georgia, serif',
        fontSize: '24px',
        letterSpacing: 2,
        color: C.text
      }).setDepth(4);

      label.setInteractive({ useHandCursor: true });
      label.on('pointerover', () => this.setIndex(i));
      label.on('pointerdown', () => { this.setIndex(i); this.activate(); });

      // Ringkasan progres di bawah item LANJUTKAN: "Level 2 - Skor 340"
      const summary = item.summary
        ? this.add.text(0, 0, item.summary, {
          fontFamily: 'Georgia, serif',
          fontSize: '13px',
          color: C.textDim,
          letterSpacing: 1
        }).setDepth(4)
        : null;

      this.menuEntries.push({ item, marker, label, summary });
    });

    this.musicBadge=this.add.text(916,458,AudioManager.music.status,{
      fontSize:'14px',fontFamily:'Arial,sans-serif',color:'#ffdfa0',backgroundColor:'#0c181e',padding:{x:14,y:11}
    }).setOrigin(1,.5).setDepth(5).setInteractive({useHandCursor:true})
      .on('pointerdown',()=>{
        if(this.transitioning||this.modalOpen)return;
        if(this.musicBadge.text.includes('Ketuk untuk')){
          AudioManager.unlockAudio();return;
        }
        this.scene.launch('AudioSettingsScene',{returnTo:'TitleScene'});this.scene.pause();
      });
    this.keyArchive=this.input.keyboard.addKey('A');
    this.keyOptions=this.input.keyboard.addKey('O');
    this.settingsBtn=this.add.text(916,352,(isTouch(this)?'':'O   •   ')+'Tampilan & kontrol',{
      fontSize:'15px',fontStyle:'bold',fontFamily:'Arial,sans-serif',color:'#ffe2ab',backgroundColor:'#2e2723',padding:{x:14,y:12}
    }).setOrigin(1,.5).setDepth(5).setInteractive({useHandCursor:true}).on('pointerdown',()=>this.preferences());
    this.focusBar=this.add.rectangle(36,0,412,27,0x66432c,.5).setDepth(2).setOrigin(0,.5);
    this.focusEdge=this.add.rectangle(36,0,3,27,0xffca79).setDepth(2);
    this.archiveBtn=this.add.text(916,405,(isTouch()?'':'A   •   ')+'Jejak Pulang   •   '+readArchive().length+'/5',{
      fontSize:'15px',fontFamily:'Georgia,serif',fontStyle:'bold',color:'#a7e9d2',backgroundColor:'#10272d',padding:{x:14,y:12}
    }).setOrigin(1,.5).setDepth(5).setInteractive({useHandCursor:true}).on('pointerdown',()=>this.openArchive());
    // Footer
    this.footerLeft = this.add.text(0, 0, '', {
      fontFamily: 'Georgia, serif',
      fontSize: '13px',
      color: C.textDim
    }).setDepth(3);

    this.footerRight = this.add.text(0, 0, '', {
      fontFamily: 'Georgia, serif',
      fontSize: '13px',
      color: C.textDim,
      align: 'right'
    }).setOrigin(1, 1).setDepth(3);

    // Kontrol papan ketuntasan
    this.keyUp = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
    this.keyDown = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN);
    this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    this.keyEnter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyLeft = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT);
    this.keyRight = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT);

    // Responsif: tata ulang seluruh elemen saat jendela berubah
    this.layout();
    if(data?.journal){data.journal=false;this.time.delayedCall(30,()=>this.openArchive());}
    const onResize = () => this.layout();
    this.scale.on('resize', onResize, this);
    this.events.once('shutdown', () => this.scale.off('resize', onResize, this));
  }

  preferences(){
    if(this.transitioning||this.modalOpen)return;
    this.scene.pause();this.scene.launch('PreferencesScene',{returnTo:'TitleScene'});
  }
  update(t) {
    this.air(t,prefs);
    const status='♫  '+AudioManager.music.status;
    if(this.musicBadge.text!==status)this.musicBadge.setText(status);
    if (this.transitioning || this.modalOpen) return;
    if(Phaser.Input.Keyboard.JustDown(this.keyOptions)){this.preferences();return;}
    if(Phaser.Input.Keyboard.JustDown(this.keyArchive)){this.openArchive();return;}
    const up = Phaser.Input.Keyboard.JustDown(this.keyUp) || Phaser.Input.Keyboard.JustDown(this.keyW);
    const down = Phaser.Input.Keyboard.JustDown(this.keyDown) || Phaser.Input.Keyboard.JustDown(this.keyS);
    const confirm = Phaser.Input.Keyboard.JustDown(this.keyEnter) || Phaser.Input.Keyboard.JustDown(this.keySpace);
    const leftRight = Phaser.Input.Keyboard.JustDown(this.keyLeft) || Phaser.Input.Keyboard.JustDown(this.keyRight);

    if (up) {
      this.setIndex((this.selectedIndex - 1 + MENU_ITEMS.length) % MENU_ITEMS.length);
      AudioManager.playButtonClick();
    } else if (down) {
      this.setIndex((this.selectedIndex + 1) % MENU_ITEMS.length);
      AudioManager.playButtonClick();
    } else if (leftRight && MENU_ITEMS[this.selectedIndex].action === 'difficulty') {
      // Panah kiri/kanan memutar tingkat kesulitan langsung
      this.cycleDifficulty();
    } else if (confirm) {
      this.activate();
    }
  }

  /** Putar tingkat kesulitan mudah → sedang → sulit → mudah ... */
  cycleDifficulty() {
    DifficultyManager.cycle();
    const idx = MENU_ITEMS.findIndex(m => m.action === 'difficulty');
    if (idx >= 0 && this.menuEntries[idx]) {
      MENU_ITEMS[idx].label = `TINGKAT KESULITAN: ${DifficultyManager.label}`;
      this.menuEntries[idx].label.setText(MENU_ITEMS[idx].label);
    }
    AudioManager.playButtonClick();
  }

  setIndex(i) {
    this.selectedIndex = i;
    const target=this.menuEntries[i].label;
    this.focusBar.y=this.focusEdge.y=target.y+target.height/2;
    this.menuEntries.forEach((entry, idx) => {
      const selected = idx === i;
      entry.marker.setText(selected ? '▸' : '');
      entry.label.setColor(selected ? C.accent : C.text);
      entry.label.setFontStyle(selected ? 'bold' : 'normal');
    });
  }

  openArchive(){
    if(this.transitioning||this.modalOpen)return;
    this.scene.launch('ArchiveScene');this.scene.pause();
  }

  activate() {
    if (this.transitioning || this.modalOpen) return;
    const action = MENU_ITEMS[this.selectedIndex].action;
    AudioManager.playButtonClick();

    switch (action) {
      case 'start':
        // Ada save aktif? Mulai baru akan menghapusnya — minta konfirmasi dulu
        if (SaveManager.hasSave()) {
          this.showNewGameConfirm();
        } else {
          this.go('StoryScene');
        }
        break;
      case 'continue':
        this.continueGame();
        break;
      case 'levelselect':
        this.go('LevelSelectScene');
        break;
      case 'trials':
        this.go('TrialSelect');
        break;
      case 'skinstore':
        this.go('SkinStoreScene');
        break;
      case 'instructions':
        this.go('InstructionsScene', { returnTo: 'TitleScene', mode: 'menu' });
        break;
      case 'audio':
        this.scene.launch('AudioSettingsScene', { returnTo: 'TitleScene' });
        this.scene.pause();
        break;
      case 'difficulty':
        this.cycleDifficulty();
        break;
      case 'slot':
        SaveManager.selectSlot(SaveManager.activeSlot % 3 + 1);
        this.scene.restart();
        break;
      case 'editor':
        this.go('LevelEditorScene', { level: 1 });
        break;
      case 'exit':
        this.showExitNotice();
        break;
    }
  }

  go(sceneKey, data) {
    if (this.transitioning) return;
    this.transitioning = true;
    this.cameras.main.fade(280, 0, 0, 0);
    this.time.delayedCall(300, () => this.scene.start(sceneKey, data));
  }

  /** Lanjutkan perjalanan dari save: langsung ke level tersimpan tanpa cutscene */
  continueGame() {
    const save = SaveManager.load();
    if (!save) return;
    this.go('GameScene', { level: save.level, score: save.levelStartScore, mode: 'campaign', slot: SaveManager.activeSlot, resume: save });
  }

  // ==================================================
  // KONFIRMASI MULAI BARU (save aktif akan dihapus)
  // ==================================================
  showNewGameConfirm() {
    if (this.modalOpen) return;
    this.modalOpen = true;
    const { width, height } = this.scale;

    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.72)
      .setInteractive().setDepth(200);

    const boxW = 500;
    const boxH = 200;
    const box = this.add.rectangle(width / 2, height / 2, boxW, boxH, 0x0c0e12, 0.97)
      .setStrokeStyle(1, 0x4a4436).setDepth(201);

    const title = this.add.text(width / 2, height / 2 - 58, 'MULAI PERJALANAN BARU?', {
      fontFamily: 'Georgia, serif', fontSize: '18px', color: C.accent
    }).setOrigin(0.5).setDepth(202);

    const summary = SaveManager.getSummaryText() || '';
    const msg = this.add.text(width / 2, height / 2 - 12,
      'Progres tersimpan (' + summary + ') akan dihapus\ndan perjalanan dimulai dari awal.', {
      fontFamily: 'Georgia, serif', fontSize: '15px', color: C.text,
      align: 'center', lineSpacing: 6
    }).setOrigin(0.5).setDepth(202);

    const yesBtn = this.add.text(width / 2 - 70, height / 2 + 52, 'MULAI BARU', {
      fontFamily: 'Georgia, serif', fontSize: '15px', color: C.danger,
      letterSpacing: 2
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(202);

    const noBtn = this.add.text(width / 2 + 70, height / 2 + 52, 'BATAL', {
      fontFamily: 'Georgia, serif', fontSize: '15px', color: C.textDim,
      letterSpacing: 2
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(202);

    yesBtn.on('pointerover', () => yesBtn.setColor('#e88474'));
    yesBtn.on('pointerout', () => yesBtn.setColor(C.danger));
    noBtn.on('pointerover', () => noBtn.setColor(C.accent));
    noBtn.on('pointerout', () => noBtn.setColor(C.textDim));

    const close = () => {
      this.modalOpen = false;
      AudioManager.playButtonClick();
      [overlay, box, title, msg, yesBtn, noBtn].forEach(o => o.destroy());
    };

    yesBtn.on('pointerdown', () => {
      SaveManager.clearSave();
      close();
      this.go('StoryScene');
    });
    noBtn.on('pointerdown', close);
  }

  // ==================================================
  // TATA LETAK (dipanggil saat create & resize)
  // ==================================================
  layout() {
    const w = this.scale.width;
    const h = this.scale.height;

    // Latar menutupi seluruh jendela (crop tengah)
    const bgNativeW = this.bg.width || 1620;
    const bgNativeH = this.bg.height || 540;
    const cover = Math.max(w / bgNativeW, h / bgNativeH);
    this.bg.setScale(cover).setPosition(
      (w - bgNativeW * cover) * .69,
      (h - bgNativeH * cover) / 2
    );

    const left = 58;
    this.titleTop.setText('DESA  ALAS  KERAMAT').setFontSize('13px').setPosition(left+3,37);
    this.titleMain.setText('MISTERI KKN').setFontSize(59).setPosition(left-3,58);
    this.titleSub.setText('GEMA SENJA   •   v0.9').setFontSize('13px').setPosition(left+3,139);
    this.ruleLine.clear();
    this.ruleLine.fillStyle(0xc29c5d,.9).fillRect(left+3,173,162,2);

    // Menu: mulai di bawah blok judul, memakai sisa tinggi layar
    const touch=isTouch(this);
    const menuTop = touch?184:195;
    const availableH = Math.max(170, h - menuTop - 52);
    const spacing = Math.max(19, Math.min(54, availableH / MENU_ITEMS.length));
    const compact = spacing < 40;

    this.menuEntries.forEach((entry, idx) => {
      const y = menuTop + idx * spacing;
      entry.marker.setFontSize(compact ? '18px' : '22px').setPosition(left - 34, y + 1);
      entry.label.setFontSize(spacing < 30 ? '15px' : compact ? '17px' : '24px').setPosition(left, y);
      if(touch){
        entry.label.setFontSize(19);
        entry.label.input.hitArea.setTo(-12,-5,Math.max(385,entry.label.width+18),spacing-1);
      }
      if (entry.summary) {
        if (compact) {
          entry.summary.setPosition(left + entry.label.width + 18, y + 4);
        } else {
          entry.summary.setPosition(left + 16, y + 27);
        }
      }
    });

    // Footer
    this.footerLeft.setText(`v${BUILD_VERSION} • ${storage.persistent ? 'Phaser 3' : 'SAVE SEMENTARA (storage diblokir)'}`);
    this.footerLeft.setPosition(left, h - 30);

    this.footerRight.setText(touch?'Ketuk menu untuk memilih':'↑ ↓   Pilih      Enter   Buka');
    this.footerRight.setPosition(w - left, h - 26);

    this.setIndex(this.selectedIndex);
  }

  // ==================================================
  // NOTICE KELUAR (sederhana, tanpa emoji)
  // ==================================================
  showExitNotice() {
    if (this.modalOpen) return;
    this.modalOpen = true;
    const { width, height } = this.scale;

    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.72)
      .setInteractive().setDepth(200);

    const boxW = 460;
    const boxH = 190;
    const box = this.add.rectangle(width / 2, height / 2, boxW, boxH, 0x0c0e12, 0.97)
      .setStrokeStyle(1, 0x4a4436).setDepth(201);

    const title = this.add.text(width / 2, height / 2 - 52, 'TERIMA KASIH SUDAH BERMAIN', {
      fontFamily: 'Georgia, serif', fontSize: '18px', color: C.accent
    }).setOrigin(0.5).setDepth(202);

    const msg = this.add.text(width / 2, height / 2 - 6,
      'Untuk keluar sepenuhnya,\ntutup tab peramban ini.', {
      fontFamily: 'Georgia, serif', fontSize: '15px', color: C.text,
      align: 'center', lineSpacing: 6
    }).setOrigin(0.5).setDepth(202);

    const backBtn = this.add.text(width / 2, height / 2 + 56, 'KEMBALI', {
      fontFamily: 'Georgia, serif', fontSize: '15px', color: C.textDim,
      letterSpacing: 2
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(202);

    backBtn.on('pointerover', () => backBtn.setColor(C.accent));
    backBtn.on('pointerout', () => backBtn.setColor(C.textDim));
    backBtn.on('pointerdown', () => {
      this.modalOpen = false;
      AudioManager.playButtonClick();
      [overlay, box, title, msg, backBtn].forEach(o => o.destroy());
    });
  }
}
