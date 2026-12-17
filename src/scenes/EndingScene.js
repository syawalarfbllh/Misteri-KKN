import {frameShot} from '../world/Atmosphere.js';
import {prefs} from '../ui/Preferences.js';
import {reasons} from '../story/Journey.js';
import {recordEnding} from '../story/Archive.js';
import {endingText} from '../story/CaseFile.js';
import {preparePixels} from '../horror/PixelArt.js';
import Phaser from 'phaser';
import AudioManager from '../utils/AudioManager.js';
import SaveManager from '../utils/SaveManager.js';

/**
 * EndingScene:
 * Cerita Penutup & Halaman Tamat Permainan (Game Complete).
 * Menampilkan resolusi cerita setelah menyelesaikan Level 3,
 * rekapitulasi skor akhir, predikat KKN, dan opsi bermain ulang.
 */
export default class EndingScene extends Phaser.Scene {
  constructor() {
    super('EndingScene');
  }

  init(data = {}) {
    this.gameMode = data.mode === 'practice' ? 'practice' : 'campaign';
    this.gameSlot = data.slot;this.variant=data.variant;
    this.story=data.story;this.helped=Array.isArray(data.helped)?data.helped:[];
    this.finalScore = data.score || 0;
    this.totalCoins = data.coins || 0;
    this.totalJamus = data.jamus || 0;
  }

  create() {
    const { width, height } = this.scale;

    // 1. Mainkan Fanfare Kemenangan & BGM Opening yang Megah
    AudioManager.playVictory();
    this.time.delayedCall(800, () => {
      AudioManager.playMusic(this, 'bgm_opening', true);
    });

    // 2. Daftar Adegan Cerita Penutup (3 Bab Penutup)
    preparePixels(this);
    const result=this.gameMode==='campaign'&&this.story?.file?.end?endingText(this.story,this.helped):null;
    this.outcome=result?.id;
    if(result)recordEnding(result.id);
    this.slides=[
      {chapter:'EPILOG I   /   '+(result?.title.toUpperCase()||'DI POSKO'),actorKey:'posko',actorY:265,actorScale:.17,
       text:result?.intro||'Rangga tiba di posko. Perjalanan latihan selesai. Masuk ke petualangan untuk menentukan nasib regu.'},
      {chapter:'EPILOG II   /   SETELAH LONCENG',actorKey:result?.id==='alone'?'radio':'naya',actorY:273,actorScale:7,
       text:result?.last||'Di atas meja ada sebuah radio. Seseorang memanggil nama Naya. Suara itu mirip suaramu sendiri.'},
      {chapter:'EPILOG III   /   CATATAN PERJALANAN',actorKey:'coin',actorScale:.12,actorY:270,isStats:true,
       text:result?result.title+'   •   Bukti terhubung '+this.story.file.links.length+'/3   •   Titipan '+this.helped.length+'/3':'Hasil latihan'}
    ];

    if(result)this.slides.splice(2,0,{chapter:'EPILOG III   /   AKIBAT PILIHANMU',actorKey:'radio',actorScale:6,actorY:259,text:reasons[result.id]});
    if(result)this.slides[3].chapter='EPILOG IV   /   CATATAN PERJALANAN';
    this.turning=false;this.currentSlideIndex = 0;
    this.isTyping = false;
    this.fullText = '';
    this.typewriterTimer = null;

    // 3. Visual Latar Belakang (Suasana Hangat Fajar)
    const bgKey = this.textures.exists('bg_outpost') ? 'bg_outpost' : 'bg_level_1';
    this.bg = this.add.image(width / 2, height / 2, bgKey)
      .setScale(Math.max(width/this.textures.get(bgKey).getSourceImage().width,height/this.textures.get(bgKey).getSourceImage().height))
      .setTint(0xffe4cc); // Nuansa hangat mentari pagi

    // Vignette & Letterbox Sinematik Emas
    const vignette = this.add.graphics();
    vignette.fillStyle(0x020617, 0.40);
    vignette.fillRect(0, 0, width, height);

    this.add.rectangle(width / 2, 22, width, 44, 0x000000, 0.95).setDepth(20);
    this.add.rectangle(width / 2, height - 22, width, 44, 0x000000, 0.95).setDepth(20);

    // Header Bab Epilog
    this.headerText = this.add.text(width / 2, 22, this.slides[0].chapter, {
      fontSize: '12px',
      color: '#fbbf24',
      fontStyle: 'bold',
      letterSpacing: 2,
      fontFamily: 'serif'
    }).setOrigin(0.5).setDepth(21);

    // Visual Aktor / Entitas Cerita (mengikuti ukuran layar)
    const actorCy = Math.round(height * 0.52);
    this.actorSprite = this.add.image(Math.round(width * 0.16), actorCy, 'posko')
      .setScale(0.32)
      .setDepth(10);

    if(!prefs.steady)this.tweens.add({
      targets: this.actorSprite,
      y: actorCy - 7,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // 4. Panel Narasi Sinematik
    const boxX = Math.round(width * 0.65);
    const boxY = Math.round(height * 0.50);
    const boxW = Phaser.Math.Clamp(Math.round(width * 0.52), 380, 640);
    const boxH = Phaser.Math.Clamp(Math.round(height * 0.52), 220, 340);

    this.dialogBox = this.add.rectangle(boxX, boxY, boxW, boxH, 0x090d16, 0.94)
      .setStrokeStyle(1.5, 0x22c55e)
      .setDepth(15)
      .setInteractive({ useHandCursor: true });

    // Indikator Halaman
    this.dotsText = this.add.text(boxX, boxY - boxH / 2 + 22, '●  ○  ○', {
      fontSize: '13px',
      color: '#22c55e',
      fontFamily: 'monospace'
    }).setOrigin(0.5).setDepth(17);

    // Teks Narasi
    this.narrativeText = this.add.text(boxX - boxW / 2 + 30, boxY - boxH / 2 + 45, '', {
      fontSize: '16px',
      color: '#e2e8f0',
      lineSpacing: 4,
      fontFamily: 'sans-serif',
      wordWrap: { width: boxW - 60 }
    }).setDepth(17);

    // Kontainer Statistik Hasil Akhir (Hanya tampil di Slide 3)
    this.statsContainer = this.add.container(boxX, boxY + 25).setDepth(18).setVisible(false);
    this.setupStatsDisplay(this.statsContainer, boxW);

    // Petunjuk Lanjut
    this.promptHint = this.add.text(boxX, boxY + boxH / 2 - 20, 'Ketuk kotak cerita atau tekan Spasi untuk lanjut ▶', {
      fontSize: '11px',
      color: '#94a3b8',
      fontFamily: 'sans-serif'
    }).setOrigin(0.5).setDepth(17);

    if(!prefs.steady)this.tweens.add({
      targets: this.promptHint,
      alpha: { from: 0.4, to: 0.9 },
      duration: 700,
      yoyo: true,
      repeat: -1
    });

    this.dialogBox.on('pointerdown', () => {
      this.handleAdvance();
    });

    // 5. Tombol Navigasi Bawah
    const btnY = height - 68;

    this.nextBtn = this.createEndingButton(width - 130, btnY, '▶  LANJUT', '#22c55e', 140, () => {
      this.handleAdvance();
    });

    this.restartBtn = this.createEndingButton(140, btnY, this.gameMode==='campaign'?'JEJAK PULANG':'MAIN LAGI', '#38bdf8', 160, () => {
      this.restartGame();
    }).setVisible(false);

    this.menuBtn = this.createEndingButton(width - 140, btnY, 'MENU UTAMA', '#eab308', 160, () => {
      this.returnToTitle();
    }).setVisible(false);

    this.keyExit=this.input.keyboard.addKey('ESC');this.leaving=false;
    // Keyboard Input
    this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyEnter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

    // Tampilkan Slide Pertama
    this.displaySlide(0);
  }

  update() {
    if(this.leaving)return;
    if(Phaser.Input.Keyboard.JustDown(this.keyExit)&&this.slides[this.currentSlideIndex]?.isStats){this.returnToTitle();return;}
    if (Phaser.Input.Keyboard.JustDown(this.keySpace) || Phaser.Input.Keyboard.JustDown(this.keyEnter)) {
      if(this.slides[this.currentSlideIndex]?.isStats&&!this.isTyping)this.restartGame();
      else this.handleAdvance();
    }
  }

  setupStatsDisplay(container, width) {
    let titleBadge = '⭐ SURVIVOR KKN';
    let badgeColor = '#94a3b8';

    if (this.finalScore >= 250) {
      titleBadge = '⭐⭐⭐ MAHASISWA TELADAN & PENAKLUK TEROR DESA';
      badgeColor = '#fbbf24';
    } else if (this.finalScore >= 120) {
      titleBadge = '⭐⭐ MAHASISWA PEMBERANI';
      badgeColor = '#38bdf8';
    }

    const scoreCard = this.add.rectangle(0, -10, width - 60, 80, 0x0f172a, 0.9)
      .setStrokeStyle(1, 0x334155);

    const scoreText = this.add.text(0, -32, `🏆 SKOR AKHIR: ${this.finalScore} POIN`, {
      fontSize: '16px',
      color: '#facc15',
      fontStyle: 'bold',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    const totalStars = SaveManager.getTotalStars();
    const detailsText = this.add.text(0, -10, `🪙 Koin: ${this.totalCoins}  •  🍶 Jamu: ${this.totalJamus}  •  ★ Bintang: ${totalStars.earned}/${totalStars.max}`, {
      fontSize: '12px',
      color: '#cbd5e1',
      fontFamily: 'sans-serif'
    }).setOrigin(0.5);

    const badgeText = this.add.text(0, 16, titleBadge, {
      fontSize: '12px',
      color: badgeColor,
      fontStyle: 'bold',
      fontFamily: 'serif'
    }).setOrigin(0.5);

    container.add([scoreCard, scoreText, detailsText, badgeText]);
  }

  displaySlide(index) {
    if (index >= this.slides.length) {
      return;
    }

    this.currentSlideIndex = index;
    const slide = this.slides[index];

    if (this.textures.exists(slide.actorKey)) {
      this.actorSprite.setTexture(slide.actorKey);
      this.actorSprite.setScale(slide.actorScale);
      this.actorSprite.y = slide.actorY;
    }

    frameShot(this,index);
    this.headerText.setText(slide.chapter);

    const dots = this.slides.map(()=> '○');
    dots[index] = '●';
    this.dotsText.setText(dots.join('   '));

    if (slide.isStats) {
      this.statsContainer.setVisible(true);
      this.nextBtn.setVisible(false);
      this.restartBtn.setVisible(true);
      this.menuBtn.setVisible(true);
      this.promptHint.setText(this.sys.game.device.input.touch?'Pilih tombol untuk melanjutkan.':this.gameMode==='campaign'?'Enter   Jejak Pulang            Esc   Menu utama':'Enter   Main lagi            Esc   Menu utama');
    } else {
      this.nextBtn.setVisible(true);this.menuBtn.setVisible(false);this.restartBtn.setVisible(false);
      this.statsContainer.setVisible(false);
    }

    this.startTypewriter(slide.text);
  }

  startTypewriter(text) {
    if (this.typewriterTimer) {
      this.typewriterTimer.remove();
    }

    this.fullText = text;
    this.narrativeText.setText('');
    this.isTyping = true;

    let charIdx = 0;
    this.typewriterTimer = this.time.addEvent({
      delay: 22,
      repeat: text.length - 1,
      callback: () => {
        charIdx++;
        this.narrativeText.setText(text.substring(0, charIdx));
        if (charIdx >= text.length) {
          this.isTyping = false;
        }
      }
    });
  }

  handleAdvance() {
    AudioManager.playButtonClick();

    if(this.turning)return;
    if (this.isTyping) {
      if (this.typewriterTimer) this.typewriterTimer.remove();
      this.isTyping = false;
      this.narrativeText.setText(this.fullText);
    } else if (this.currentSlideIndex < this.slides.length - 1) {
      this.turning=true;this.cameras.main.fade(200, 0, 0, 0);
      this.time.delayedCall(220, () => {
        this.cameras.main.fadeIn(200, 0, 0, 0);
        this.turning=false;this.displaySlide(this.currentSlideIndex + 1);
      });
    }
  }

  restartGame() {
    if(this.leaving)return;this.leaving=true;
    AudioManager.playButtonClick();
    if(this.gameMode==='campaign'){this.scene.start('TitleScene',{journal:true});return;}
    this.cameras.main.fade(350, 0, 0, 0);
    this.time.delayedCall(380, () => {
      this.scene.start('GameScene', { level: 1, score: 0, mode: this.gameMode, slot: this.gameSlot });
    });
  }

  returnToTitle() {
    if(this.leaving)return;this.leaving=true;
    AudioManager.playButtonClick();
    this.cameras.main.fade(300, 0, 0, 0);
    this.time.delayedCall(320, () => {
      this.scene.start('TitleScene');
    });
  }

  createEndingButton(x, y, text, accentColor, width, callback) {
    const container = this.add.container(x, y).setDepth(30);

    const bg = this.add.rectangle(0, 0, width, 38, 0x090d16, 0.95)
      .setStrokeStyle(1.5, 0x334155);

    const label = this.add.text(0, 0, text, {
      fontSize: '12px',
      color: '#f8fafc',
      fontStyle: 'bold',
      fontFamily: 'sans-serif'
    }).setOrigin(0.5);

    container.add([bg, label]);
    container.setSize(width, 38);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerover', () => {
      bg.setFillStyle(0x1e293b, 0.96);
      bg.setStrokeStyle(1.5, Phaser.Display.Color.HexStringToColor(accentColor).color);
      label.setColor(accentColor);
    });

    container.on('pointerout', () => {
      bg.setFillStyle(0x090d16, 0.95);
      bg.setStrokeStyle(1.5, 0x334155);
      label.setColor('#f8fafc');
    });

    container.on('pointerdown', callback);

    return container;
  }
}

