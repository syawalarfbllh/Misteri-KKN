import {isTouch} from '../ui/MobileShell.js';
import {hintKeys} from '../ui/Preferences.js';
import Phaser from 'phaser';
import AudioManager from '../utils/AudioManager.js';

/**
 * InstructionsScene:
 * Halaman Petunjuk Permainan & Panduan Bertahan Hidup KKN.
 * Menjelaskan kontrol pergerakan, navigasi jurang, rintangan gaib, item, serta aturan menang/kalah.
 * Mendukung mode 'menu' (dari Menu Utama) dan 'briefing' (sebelum Level 1).
 */
export default class InstructionsScene extends Phaser.Scene {
  constructor() {
    super('InstructionsScene');
  }

  init(data) {
    this.mode = data.mode || 'menu'; // 'menu', 'briefing', atau 'pause'
    this.returnTo = data.returnTo || 'TitleScene';
    this.returnScene = data.returnScene || null; // scene permainan asal (mode pause)
  }

  create() {
    // Saat dibuka dari menu jeda, layar ini harus di atas PauseMenuScene
    this.scene.bringToTop();

    const { width, height } = this.scale;

    const isPauseMode = this.mode === 'pause';

    // Musik hanya untuk mode menu/briefing (di mode pause, musik sudah dihentikan)
    if (!isPauseMode) {
      AudioManager.playMusic(this, 'bgm_opening', true);
    }

    // 1. Background Horor Temaram
    this.add.image(width / 2, height / 2, 'bg_level_1')
      .setScale(height / this.textures.get('bg_level_1').getSourceImage().height)
      .setTint(0x475569);

    const vignette = this.add.graphics();
    vignette.fillStyle(0x020617, 0.78);
    vignette.fillRect(0, 0, width, height);

    // 2. Header Judul Petunjuk
    const isBriefing = this.mode === 'briefing';
    this.add.text(width/2,33,isBriefing?'Suara keenam':'Panduan permainan',{
      fontSize:'25px',fontStyle:'bold',fontFamily:'Georgia,serif',color:'#ffdea0'
    }).setOrigin(.5);
    this.add.text(width/2,64,'Bicara dengan Dimas di dekat peti. Ikuti misi, buka tiga segel di setiap bab, lalu capai posko.',{
      fontSize:'14px',fontFamily:'Georgia,serif',color:'#ecdabb'
    }).setOrigin(.5);
    const touch=isTouch(this);
    const labels={A:'◀',D:'▶',SHIFT:'LARI',SPASI:'LOMPAT',S:'▼',Q:'HINDAR',W:'▲',E:'AKSI',TAB:'PETA',ESC:'MENU',R:'ULANGI',I:'TAS',X:'ITEM',J:'MISI',L:'SENTER',C:'UMPAN',K:'BUKTI'};
    const card=(x,y,title,items)=>this.createInstructionCard(x,y,430,175,title,'#f4d188',touch?
      items.map(item=>item.keycaps?{...item,keycaps:item.keycaps.map(k=>labels[k]||k),
        desc:item.desc.replace('lepas dengan E','lepas lagi')}:item):items.map(item=>item.keycaps?{...item,keycaps:item.keycaps.map(k=>
          hintKeys(k==='SPASI'?'Spasi':k==='SHIFT'?'Shift':k).toUpperCase())}:item));
    card(255,175,'BERGERAK',[
      {keycaps:['A','D','SHIFT'],desc:'Jalan dan lari. Berhenti untuk memulihkan stamina.'},
      {keycaps:['SPASI'],desc:'Tahan untuk melompat lebih tinggi.'},
      {keycaps:['S','Q'],desc:'Merunduk di bawah balok atau hindari hantu.'},
      {note:'Kedua tepi jurang ditandai patok jingga. Lompat sebelum mencapai patok.'}
    ]);
    card(705,175,'MENJELAJAHI MEDAN',[
      {keycaps:['W','S'],desc:'Naik dan turun tangga. Arah samping untuk lepas.'},
      {keycaps:['E'],desc:'Bicara, buka segel, periksa benda atau dorong peti.'},
      {keycaps:['E'],desc:'Masuk atau keluar dari pondok bermata hijau.'},
      {note:'Tahan arah ke tepi saat jatuh untuk bergantung. Gunakan ▲ untuk naik, ▼ untuk turun.'}
    ]);
    card(255,368,'PETA DAN CATATAN',[
      {keycaps:['TAB'],desc:'Buka peta atau baca ulang catatan yang ditemukan.'},
      {keycaps:['E'],desc:'Aktifkan tuas jembatan setelah mendapat satu catatan.'},
      {keycaps:['I','X'],desc:'Buka tas atau pakai racikan di kanan atas.'},
      {note:'Titipkan bekal di bendera untuk memulihkan kontak. Dua catatan membuka ruang rahasia dan membantu menyusun bukti.'}
    ]);
    card(705,368,'MISI DAN ANCAMAN',[
      {keycaps:['J','K'],desc:'Cek misi, hubungkan bukti dan pantau regu.'},
      {keycaps:['L'],desc:'Sorot Kuntilanak. Tatap Bayangan agar ia diam.'},
      {keycaps:['C'],desc:'Alihkan Pocong dengan suara di belakangmu.'},
      {note:'Hindari panah sergapan. Lompati kabut merah atau racik pelita. Berlindung di pondok memulihkan kewarasan.'}
    ]);

    // 4. Tombol Aksi Bawah
    const btnY = height - 42;
    this.add.text(480,465,touch?'Ketuk panel nyawa untuk melihat skor dan koleksi.':'B   Status lengkap    •    O   Tampilan dan kontrol dari menu utama atau jeda',
      {fontSize:'13px',fontFamily:'Arial,sans-serif',color:'#ffe3a7'}).setOrigin(.5);

    if (isBriefing) {
      // Tombol Mulai Level 1 (Primary)
      this.createActionButton(width / 2 + 100, btnY, 'MULAI PERJALANAN', '#22c55e', 260, () => {
        this.startLevel1();
      });

      // Tombol Kembali ke Menu
      this.createActionButton(width / 2 - 170, btnY, 'MENU UTAMA', '#94a3b8', 160, () => {
        this.returnToMenu();
      });
    } else if (this.mode === 'pause') {
      // Dari menu jeda: kembali ke menu jeda permainan
      this.createActionButton(width / 2, btnY, 'KEMBALI KE PERMAINAN', '#e3c87f', 240, () => {
        this.returnToMenu();
      });
    } else {
      // Tombol Kembali ke Menu Utama
      this.createActionButton(width / 2, btnY, 'KEMBALI KE MENU UTAMA', '#38bdf8', 240, () => {
        this.returnToMenu();
      });
    }

    // Shortcut Keyboard
    this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyEnter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
  }

  update() {
    if (this.mode === 'briefing') {
      if (Phaser.Input.Keyboard.JustDown(this.keySpace) || Phaser.Input.Keyboard.JustDown(this.keyEnter)) {
        this.startLevel1();
      }
    }
  }

  createInstructionCard(x, y, w, h, title, accentColor, items) {
    const container = this.add.container(x, y);

    const bg = this.add.rectangle(0, 0, w, h, 0x0e151c, 0.95)
      .setStrokeStyle(1.5, 0x1e293b);

    const titleBg = this.add.rectangle(0, -h / 2 + 18, w, 32, 0x253030, 0.95);
    const titleText = this.add.text(-w / 2 + 16, -h / 2 + 18, title, {
      fontSize: '12px',
      color: accentColor,
      fontStyle: 'bold',
      fontFamily: 'sans-serif'
    }).setOrigin(0, 0.5);

    container.add([bg, titleBg, titleText]);

    let curY = -h / 2 + 48;

    items.forEach(item => {
      if (item.keycaps) {
        let keycapX = -w / 2 + 16;
        item.keycaps.forEach(k => {
          const kw = Math.max(26, k.length * 9 + 12);
          const keyBg = this.add.rectangle(keycapX + kw / 2, curY, kw, 22, 0x1e293b, 1)
            .setStrokeStyle(1, 0x475569);
          const keyText = this.add.text(keycapX + kw / 2, curY, k, {
            fontSize: '11px',
            color: '#f8fafc',
            fontStyle: 'bold',
            fontFamily: 'monospace'
          }).setOrigin(0.5);

          container.add([keyBg, keyText]);
          keycapX += kw + 5;
        });

        const descText = this.add.text(keycapX + 6, curY, item.desc, {
          fontSize: '12px',
          color: '#d9dedc',
          fontFamily: 'sans-serif',
          wordWrap: { width: w - (keycapX - (-w / 2)) - 25 }
        }).setOrigin(0, 0.5);

        container.add(descText);
        curY += 28;
      } else if (item.note) {
        const noteText = this.add.text(-w / 2 + 16, curY + 6, item.note, {
          fontSize: '12px',
          color: '#c3cfcf',
          fontStyle: 'italic',
          fontFamily: 'sans-serif',
          wordWrap: { width: w - 32 }
        }).setOrigin(0, 0);

        container.add(noteText);
      }
    });

    return container;
  }

  createActionButton(x, y, text, accentColor, width, callback) {
    const container = this.add.container(x, y);

    const bg = this.add.rectangle(0, 0, width, 40, 0x090d16, 0.95)
      .setStrokeStyle(1.5, 0x334155);

    const label = this.add.text(0, 0, text, {
      fontSize: '13px',
      color: '#f8fafc',
      fontStyle: 'bold',
      fontFamily: 'sans-serif'
    }).setOrigin(0.5);

    container.add([bg, label]);
    container.setSize(width, 40);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerover', () => {
      bg.setFillStyle(0x1e293b, 0.96);
      bg.setStrokeStyle(1.5, Phaser.Display.Color.HexStringToColor(accentColor).color);
      label.setColor(accentColor);
      this.tweens.add({
        targets: container,
        scaleX: 1.03,
        scaleY: 1.03,
        duration: 100
      });
    });

    container.on('pointerout', () => {
      bg.setFillStyle(0x090d16, 0.95);
      bg.setStrokeStyle(1.5, 0x334155);
      label.setColor('#f8fafc');
      this.tweens.add({
        targets: container,
        scaleX: 1.0,
        scaleY: 1.0,
        duration: 100
      });
    });

    container.on('pointerdown', () => {
      AudioManager.playButtonClick();
      callback();
    });

    return container;
  }

  startLevel1() {
    this.cameras.main.fade(350, 0, 0, 0);
    this.time.delayedCall(380, () => {
      this.scene.start('GameScene', { level: 1, score: 0 });
    });
  }

  returnToMenu() {
    // Mode 'pause': aktifkan kembali menu jeda (permainan tetap dijeda)
    if (this.mode === 'pause') {
      this.scene.stop();
      this.scene.resume('PauseMenuScene');
      return;
    }

    this.cameras.main.fade(250, 0, 0, 0);
    this.time.delayedCall(270, () => {
      this.scene.start('TitleScene');
    });
  }
}

