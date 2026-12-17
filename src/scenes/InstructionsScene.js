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
      .setDisplaySize(width, height)
      .setTint(0x475569);

    const vignette = this.add.graphics();
    vignette.fillStyle(0x020617, 0.78);
    vignette.fillRect(0, 0, width, height);

    // 2. Header Judul Petunjuk
    const isBriefing = this.mode === 'briefing';
    const titleText = isBriefing ? '📜 PANDUAN SINGKAT SEBELUM LEVEL 1' : '📜 PETUNJUK LENGKAP PERMAINAN';
    const subText = isBriefing
      ? 'Pelajari dasar kendali dan aturan bertahan hidup sebelum memasuki desa!'
      : 'Panduan lengkap navigasi, rintangan, dan mekanisme game Misteri KKN';

    this.add.text(width / 2, 38, titleText, {
      fontSize: '20px',
      color: '#fbbf24',
      fontStyle: 'bold',
      fontFamily: 'serif'
    }).setOrigin(0.5);

    this.add.text(width / 2, 64, subText, {
      fontSize: '12px',
      color: '#94a3b8',
      fontFamily: 'sans-serif'
    }).setOrigin(0.5);

    // 3. Grid 4 Kartu Panduan
    const cardW = 430;
    const cardH = 175;
    const cardLeftX = width / 2 - 225;
    const cardRightX = width / 2 + 225;
    const cardRow1Y = 175;
    const cardRow2Y = 368;

    // KARTU 1: Gerakan & Melompat
    this.createInstructionCard(
      cardLeftX, cardRow1Y, cardW, cardH,
      '🎮 KONTROL GERAKAN & MELOMPAT',
      '#38bdf8',
      [
        { keycaps: ['A', 'D', '◄', '►'], desc: 'Berjalan ke kiri / kanan' },
        { keycaps: ['W', '▲', 'SPASI'], desc: 'Melompat ke atas' },
        { keycaps: ['SHIFT','S','Q'], desc: 'Lari / merunduk / hindar (stamina)' },
        { note: 'E: aksi peti dan persembunyian. W/S: tangga. Tahan lompat untuk lebih tinggi.' }
      ]
    );

    // KARTU 2: Rintangan & Jurang Alami
    this.createInstructionCard(
      cardRightX, cardRow1Y, cardW, cardH,
      '⚠️ JURANG ALAMI & GANGGUAN GAIB',
      '#ef4444',
      [
        { keycaps: ['JURANG'], desc: 'Jembatan runtuh terputus secara alami. Jangan sampai terperosok!' },
        { keycaps: ['HANTU'], desc: 'Kuntilanak berpatroli di udara. Hindari kontak fisik secara langsung.' },
        { note: '💡 Tips: Manfaatkan pijakan batu melayang resmi untuk melompati jurang dan hantu.' }
      ]
    );

    // KARTU 3: Item Bekal & Koleksi
    this.createInstructionCard(
      cardLeftX, cardRow2Y, cardW, cardH,
      '💎 ITEM BEKAL & KOLEKSI',
      '#eab308',
      [
        { keycaps: ['🪙 KOIN'], desc: '+10 Poin. Bekal logistik penting mahasiswa KKN.' },
        { keycaps: ['🍶 JAMU'], desc: '+50 Poin. Ramuan tradisional tolak bala penangkal mistis.' },
        { note: '💡 Kumpulkan semua koin dan jamu di setiap level untuk mendapatkan skor maksimal!' }
      ]
    );

    // KARTU 4: Misi, Menang & Kalah
    this.createInstructionCard(
      cardRightX, cardRow2Y, cardW, cardH,
      '🎯 MISI, MENANG & KALAH',
      '#22c55e',
      [
        { keycaps: ['🏁 POSKO'], desc: 'Capai Posko KKN di ujung kanan untuk menyelesaikan level.' },
        { keycaps: ['R'], desc: 'Tekan R kapan saja untuk mengulang / respawn manual level.' },
        { note: '🏆 Selesaikan Level 1 (Desa) → Level 2 (Hutan) → Level 3 (Kuil Candi) untuk menamatkan game!' }
      ]
    );

    // 4. Tombol Aksi Bawah
    const btnY = height - 42;

    if (isBriefing) {
      // Tombol Mulai Level 1 (Primary)
      this.createActionButton(width / 2 + 100, btnY, '🚀  MULAI LEVEL 1 SEKARANG', '#22c55e', 260, () => {
        this.startLevel1();
      });

      // Tombol Kembali ke Menu
      this.createActionButton(width / 2 - 170, btnY, '🏠  MENU UTAMA', '#94a3b8', 160, () => {
        this.returnToMenu();
      });
    } else if (this.mode === 'pause') {
      // Dari menu jeda: kembali ke menu jeda permainan
      this.createActionButton(width / 2, btnY, 'KEMBALI KE PERMAINAN', '#e3c87f', 240, () => {
        this.returnToMenu();
      });
    } else {
      // Tombol Kembali ke Menu Utama
      this.createActionButton(width / 2, btnY, '⬅  KEMBALI KE MENU UTAMA', '#38bdf8', 240, () => {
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

    const bg = this.add.rectangle(0, 0, w, h, 0x090d16, 0.92)
      .setStrokeStyle(1.5, 0x1e293b);

    const titleBg = this.add.rectangle(0, -h / 2 + 18, w, 32, 0x0f172a, 0.95);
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
          fontSize: '11px',
          color: '#cbd5e1',
          fontFamily: 'sans-serif',
          wordWrap: { width: w - (keycapX - (-w / 2)) - 25 }
        }).setOrigin(0, 0.5);

        container.add(descText);
        curY += 28;
      } else if (item.note) {
        const noteText = this.add.text(-w / 2 + 16, curY + 6, item.note, {
          fontSize: '10.5px',
          color: '#94a3b8',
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

