import {frameShot} from '../world/Atmosphere.js';
import {prefs} from '../ui/Preferences.js';
import {preparePixels} from '../horror/PixelArt.js';
import Phaser from 'phaser';
import AudioManager from '../utils/AudioManager.js';

/**
 * StoryScene:
 * Cerita Pembuka Sinematik bergaya Pixel Art & Horor Tradisional.
 * Memperkenalkan latar belakang KKN, karakter utama, teror jurang & hantu,
 * serta misi mencapai Posko KKN sebelum memulai Level 1.
 */
export default class StoryScene extends Phaser.Scene {
  constructor() {
    super('StoryScene');
  }

  create() {
    const { width, height } = this.scale;

    // 1. Musik Latar Sinematik (Opening BGM)
    AudioManager.playMusic(this, 'bgm_opening', true);

    // 2. Daftar Adegan Cerita (3 Bab Berkelanjutan)
    preparePixels(this);
    this.slides = [
      {chapter:'DUSUN WENING   /   17.55',bgKey:'bg_level_1',actorKey:'player',actorX:192,actorY:274,actorScale:.18,
       text:'Namaku Rangga. Kami berlima datang untuk KKN. Sebelum berpencar, Naya selalu mengabsen kami lewat radio.\n\n“Rangga, Dimas, Sinta, Bayu…”\n\nBiasanya aku yang menjawab, “Naya! Lengkap.” Sore ini, ada yang mendahuluiku.'},
      {chapter:'PANGGILAN KEENAM   /   17.56',bgKey:'bg_level_2',actorKey:'radio',actorX:191,actorY:272,actorScale:9,
       text:'“Naya, ke rumah tua. Sendirian.”\n\nItu suaraku. Padahal radioku masih di dalam tas.\n\n“Aku berangkat sekarang, Ga.”\n\nLalu suara Naya terputus.'},
      {chapter:'LONCENG   /   18.00',bgKey:'bg_level_1',actorKey:'naya',actorX:192,actorY:272,actorScale:7,
       text:'Saat lonceng magrib berbunyi, jam tanganku mundur ke 17.56. Aku kembali ke jalan yang sama. Naya belum pulang.\n\nKamu bermain sebagai Rangga. Temui Dimas di samping peti. Cari Naya dan bawa regu pulang bersama.'}
    ];

    this.currentSlideIndex = 0;
    this.isTyping = false;
    this.fullText = '';
    this.displayedText = '';
    this.typewriterTimer = null;

    // 3. Elemen Visual Latar & Sinematik
    this.bg = this.add.image(width / 2, height / 2, this.slides[0].bgKey)
      .setScale(height / this.textures.get('bg_level_1').getSourceImage().height)
      .setTint(0x8899aa);

    // Vignette & Letterbox Sinematik
    const vignette = this.add.graphics();
    vignette.fillStyle(0x020617, 0.40);
    vignette.fillRect(0, 0, width, height);

    // Letterbox bars (efek film bioskop)
    this.add.rectangle(width / 2, 22, width, 44, 0x000000, 0.95).setDepth(20);
    this.add.rectangle(width / 2, height - 22, width, 44, 0x000000, 0.95).setDepth(20);

    // Judul Header Sinematik
    this.headerText = this.add.text(width / 2, 22, this.slides[0].chapter, {
      fontSize: '12px',
      color: '#fbbf24',
      fontStyle: 'bold',
      letterSpacing: 2,
      fontFamily: 'serif'
    }).setOrigin(0.5).setDepth(21);

    // Wadah Visual Karakter / Objek Adegan (mengikuti ukuran layar)
    const actorCy = Math.round(height * 0.52);
    this.actorSprite = this.add.image(Math.round(width * 0.16), actorCy, 'player')
      .setScale(0.16)
      .setDepth(10);

    // Animasi mengambang / bernapas lembut pada aktor
    if(!prefs.steady)this.tweens.add({
      targets: this.actorSprite,
      y: actorCy - 6,
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // 4. Panel Dialog Teks Narasi (Parchment Card)
    const boxX = Math.round(width * 0.65);
    const boxY = Math.round(height * 0.50);
    const boxW = Phaser.Math.Clamp(Math.round(width * 0.52), 380, 640);
    const boxH = Phaser.Math.Clamp(Math.round(height * 0.52), 220, 330);

    const dialogBox = this.add.rectangle(boxX, boxY, boxW, boxH, 0x090d16, 0.92)
      .setStrokeStyle(1.5, 0x334155)
      .setDepth(15)
      .setInteractive({ useHandCursor: true });

    // Efek garis hiasan sudut emas
    const cornerBorder = this.add.graphics().setDepth(16);
    cornerBorder.lineStyle(1.5, 0xf59e0b, 0.8);
    // Pojok kiri atas
    cornerBorder.strokeLineShape(new Phaser.Geom.Line(boxX - boxW/2 + 8, boxY - boxH/2 + 8, boxX - boxW/2 + 28, boxY - boxH/2 + 8));
    cornerBorder.strokeLineShape(new Phaser.Geom.Line(boxX - boxW/2 + 8, boxY - boxH/2 + 8, boxX - boxW/2 + 8, boxY - boxH/2 + 28));
    // Pojok kanan bawah
    cornerBorder.strokeLineShape(new Phaser.Geom.Line(boxX + boxW/2 - 8, boxY + boxH/2 - 8, boxX + boxW/2 - 28, boxY + boxH/2 - 8));
    cornerBorder.strokeLineShape(new Phaser.Geom.Line(boxX + boxW/2 - 8, boxY + boxH/2 - 8, boxX + boxW/2 - 8, boxY + boxH/2 - 28));

    // Indikator Halaman (Slide Dots)
    this.dotsText = this.add.text(boxX, boxY - boxH / 2 + 22, '●  ○  ○', {
      fontSize: '13px',
      color: '#f59e0b',
      fontFamily: 'monospace'
    }).setOrigin(0.5).setDepth(17);

    // Teks Narasi Typewriter
    this.narrativeText = this.add.text(boxX - boxW / 2 + 30, boxY - boxH / 2 + 45, '', {
      fontSize: '17px',
      color: '#e2e8f0',
      lineSpacing: 4,
      fontFamily: 'sans-serif',
      wordWrap: { width: boxW - 60 }
    }).setDepth(17);

    // Petunjuk klik untuk mempercepat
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

    // Klik dialog box untuk lanjut / selesaikan teks
    dialogBox.on('pointerdown', () => {
      this.handleAdvance();
    });

    // 5. Tombol Navigasi Bawah: "LANJUT" & "LEWATI CERITA"
    const btnY = height - 68;

    this.createStoryButton(width - 120, btnY, '▶  LANJUT', '#22c55e', 140, () => {
      this.handleAdvance();
    });

    this.createStoryButton(120, btnY, 'LEWATI CERITA', '#94a3b8', 160, () => {
      this.skipStory();
    });

    // Kontrol Keyboard (Space & Enter)
    this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyEnter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

    // Jalankan Slide Pertama
    this.displaySlide(0);
  }

  update() {
    if (Phaser.Input.Keyboard.JustDown(this.keySpace) || Phaser.Input.Keyboard.JustDown(this.keyEnter)) {
      this.handleAdvance();
    }
  }

  displaySlide(index) {
    if (index >= this.slides.length) {
      this.finishStory();
      return;
    }

    this.currentSlideIndex = index;
    const slide = this.slides[index];

    // Ganti latar belakang dengan transisi halus
    if (this.textures.exists(slide.bgKey)) {
      this.bg.setTexture(slide.bgKey);
    }

    // Ganti aktor / fokus visual
    if (this.textures.exists(slide.actorKey)) {
      this.actorSprite.setTexture(slide.actorKey);
      this.actorSprite.setPosition(slide.actorX, slide.actorY);
      this.actorSprite.setScale(slide.actorScale);
    }

    // Perbarui header bab
    frameShot(this,index);
    this.headerText.setText(slide.chapter);

    // Perbarui titik indikator
    const dots = ['○', '○', '○'];
    dots[index] = '●';
    this.dotsText.setText(dots.join('   '));

    // Mulai pengetikan narasi
    this.startTypewriter(slide.text);
  }

  startTypewriter(text) {
    if (this.typewriterTimer) {
      this.typewriterTimer.remove();
    }

    this.fullText = text;
    this.displayedText = '';
    this.narrativeText.setText('');
    this.isTyping = true;

    let charIdx = 0;
    this.typewriterTimer = this.time.addEvent({
      delay: 24,
      repeat: text.length - 1,
      callback: () => {
        charIdx++;
        this.displayedText = text.substring(0, charIdx);
        this.narrativeText.setText(this.displayedText);

        if (charIdx >= text.length) {
          this.isTyping = false;
        }
      }
    });
  }

  handleAdvance() {
    AudioManager.playButtonClick();

    if (this.isTyping) {
      // Jika sedang mengetik, langsung selesaikan teks utuh
      if (this.typewriterTimer) {
        this.typewriterTimer.remove();
      }
      this.isTyping = false;
      this.narrativeText.setText(this.fullText);
    } else {
      // Jika teks sudah selesai, berpindah ke slide berikutnya
      this.cameras.main.fade(200, 0, 0, 0);
      this.time.delayedCall(220, () => {
        this.cameras.main.fadeIn(200, 0, 0, 0);
        this.displaySlide(this.currentSlideIndex + 1);
      });
    }
  }

  skipStory() {
    AudioManager.playButtonClick();
    this.finishStory();
  }

  finishStory() {
    this.cameras.main.fade(320, 0, 0, 0);
    this.time.delayedCall(340, () => {
      // Alur: Story Telling -> Petunjuk Singkat sebelum Level 1
      this.scene.start('InstructionsScene', {
        mode: 'briefing',
        returnTo: 'TitleScene'
      });
    });
  }

  createStoryButton(x, y, text, accentColor, width, callback) {
    const container = this.add.container(x, y).setDepth(30);

    const bg = this.add.rectangle(0, 0, width, 38, 0x090d16, 0.92)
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
      bg.setFillStyle(0x090d16, 0.92);
      bg.setStrokeStyle(1.5, 0x334155);
      label.setColor('#f8fafc');
    });

    container.on('pointerdown', callback);

    return container;
  }
}

