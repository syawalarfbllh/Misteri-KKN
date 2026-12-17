// ============================================================
// FILE: src/scenes/LevelSelectScene.js
// Halaman Pilih Level (Level Select) bergaya RPG klasik:
// - Menampilkan 3 wilayah level (Desa, Hutan Angker, Dunia Mistis)
// - Menampilkan rating 1–3 bintang tersimpan per level dari SaveManager
// - Menampilkan rekor persentase koin & jumlah kematian terbaik
// - Mendukung navigasi mouse & keyboard (Kiri/Kanan, Enter/Spasi, ESC)
// ============================================================
import Phaser from 'phaser';
import AudioManager from '../utils/AudioManager.js';
import SaveManager from '../utils/SaveManager.js';
import { LEVEL_CONFIGS } from '../config/levels.js';
import { STAR_RATING_RULES } from '../config/gameBalance.js';

const C = {
  text: '#d8d0ba',
  dim: '#8a8574',
  gold: '#e3c87f',
  goldBright: '#ffd76a',
  goldSoft: 0xb39b62,
  green: '#9cc98a',
  panel: 0x0c0e12,
  panelHover: 0x151923,
  line: 0x4a4436
};

const LEVELS = [1, 2, 3];

export default class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super('LevelSelectScene');
  }

  init(data) {
    this.selectedIdx = typeof data?.selectedIdx === 'number'
      ? Phaser.Math.Clamp(data.selectedIdx, 0, LEVELS.length - 1)
      : 0;
  }

  create() {
    const { width, height } = this.scale;

    AudioManager.playMusic(this, 'bgm_opening', true);
    this.input.once('pointerdown', () => AudioManager.unlockAudio(this));

    // Latar belakang bernuansa posko malam
    const bgKey = this.textures.exists('bg_outpost') ? 'bg_outpost' : 'bg_level_2';
    const bg = this.add.image(width / 2, height / 2, bgKey);
    const cover = Math.max(width / (bg.width || 1620), height / (bg.height || 540));
    bg.setScale(cover).setDepth(0);

    this.add.rectangle(width / 2, height / 2, width, height, 0x05070a, 0.86).setDepth(1);

    const serif = 'Georgia, "Times New Roman", serif';
    const topY = Math.max(42, height * 0.08);

    // Header judul & total bintang
    this.add.text(width / 2, topY, 'LATIHAN LEVEL', {
      fontFamily: serif,
      fontSize: '32px',
      fontStyle: 'bold',
      color: C.gold,
      stroke: '#000000',
      strokeThickness: 4,
      letterSpacing: 3
    }).setOrigin(0.5).setDepth(5);

    this.add.text(width / 2, topY + 34, 'Pilih wilayah untuk menjelajah atau ulangi demi rating bintang terbaik', {
      fontFamily: serif,
      fontSize: '13px',
      color: C.dim
    }).setOrigin(0.5).setDepth(5);

    const totalStars = SaveManager.getTotalStars(LEVELS);
    const totalStarBadgeX = width / 2;
    const totalStarBadgeY = topY + 64;
    this.add.star(totalStarBadgeX - 96, totalStarBadgeY, 5, 5, 10, 0xe3c87f, 1)
      .setStrokeStyle(1, 0xffd76a)
      .setDepth(5);
    this.add.text(totalStarBadgeX + 8, totalStarBadgeY, `TOTAL BINTANG: ${totalStars.earned} / ${totalStars.max}`, {
      fontFamily: serif,
      fontSize: '15px',
      fontStyle: 'bold',
      color: C.goldBright,
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(5);

    // Kartu Level 1–3
    const ratings = SaveManager.getAllLevelRatings(LEVELS);
    const availW = Math.min(width - 64, 1020);
    const gap = Math.max(16, Math.min(28, availW * 0.03));
    const cardW = Math.floor((availW - gap * 2) / 3);
    const cardH = Phaser.Math.Clamp(Math.round(height * 0.56), 290, 360);
    const cardsY = Math.round(height * 0.54);
    const startX = width / 2 - (cardW + gap);

    this.cards = LEVELS.map((lvl, idx) => {
      const cx = startX + idx * (cardW + gap);
      const cfg = LEVEL_CONFIGS[lvl];
      const rating = ratings[lvl];
      return this.createLevelCard(cx, cardsY, cardW, cardH, lvl, cfg, rating, idx);
    });

    // Penjelasan aturan rating bintang (bawah kartu)
    const rulesY = Math.min(height - 78, cardsY + cardH / 2 + 26);
    const r3 = STAR_RATING_RULES.threeStars;
    const r2 = STAR_RATING_RULES.twoStars;
    this.add.text(
      width / 2,
      rulesY,
      `Aturan Bintang:   3★ >=${r3.minCoinPercent}% Koin & ${r3.maxDeaths} Mati   •   2★ >=${r2.minCoinPercent}% Koin & <=${r2.maxDeaths} Mati   •   1★ Selesaikan Level`,
      {
        fontFamily: serif,
        fontSize: '12px',
        color: C.dim,
        align: 'center'
      }
    ).setOrigin(0.5).setDepth(5);

    // Tombol kembali ke Menu Utama
    const backBtn = this.add.text(width / 2, height - 36, 'KEMBALI KE MENU UTAMA [ESC]', {
      fontFamily: serif,
      fontSize: '14px',
      color: C.dim,
      letterSpacing: 2
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(6);

    backBtn.on('pointerover', () => backBtn.setColor(C.gold));
    backBtn.on('pointerout', () => backBtn.setColor(C.dim));
    backBtn.on('pointerdown', () => this.goBack());

    // Kontrol keyboard
    this.keyLeft = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT);
    this.keyRight = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT);
    this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyEnter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyEsc = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

    this.setSelected(this.selectedIdx);

    // Responsif saat ukuran jendela berubah
    this.handleResize = () => {
      this.scene.restart({ selectedIdx: this.selectedIdx });
    };
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });
  }

  createLevelCard(cx, cy, w, h, levelNum, cfg, rating, idx) {
    const serif = 'Georgia, "Times New Roman", serif';
    const container = this.add.container(cx, cy).setDepth(4);

    const bg = this.add.rectangle(0, 0, w, h, C.panel, 0.94)
      .setStrokeStyle(1.5, C.line);

    // Preview panorama level (bagian atas kartu)
    const thumbH = Math.round(h * 0.27);
    const thumbY = -h / 2 + thumbH / 2 + 10;
    const thumbW = w - 20;
    const thumbKey = this.textures.exists(cfg.bgKey) ? cfg.bgKey : 'bg_level_1';
    const thumb = this.add.image(0, thumbY, thumbKey)
      .setDisplaySize(thumbW, thumbH);
    if (cfg.ambientColor) thumb.setTint(cfg.ambientColor);

    const thumbShade = this.add.rectangle(0, thumbY, thumbW, thumbH, 0x05070a, 0.35)
      .setStrokeStyle(1, 0x2c303a);

    // Label singkat level (tanpa "LEVEL X • " jika ingin dua baris rapi)
    const rawTitle = cfg.title || `LEVEL ${levelNum}`;
    const parts = rawTitle.split('•');
    const levelTag = (parts[0] || `LEVEL ${levelNum}`).trim();
    const zoneName = (parts[1] || rawTitle).trim();

    const tagText = this.add.text(0, thumbY - 12, levelTag, {
      fontFamily: serif,
      fontSize: '12px',
      fontStyle: 'bold',
      color: C.goldBright,
      stroke: '#000000',
      strokeThickness: 3,
      letterSpacing: 2
    }).setOrigin(0.5);

    const nameText = this.add.text(0, thumbY + 12, zoneName, {
      fontFamily: serif,
      fontSize: w < 260 ? '12px' : '14px',
      fontStyle: 'bold',
      color: C.text,
      stroke: '#000000',
      strokeThickness: 3,
      align: 'center',
      wordWrap: { width: thumbW - 12 }
    }).setOrigin(0.5);

    // Baris 3 Bintang
    const starsY = thumbY + thumbH / 2 + 34;
    const earnedStars = rating ? rating.stars : 0;
    const starObjects = [];
    for (let s = 0; s < 3; s++) {
      const filled = s < earnedStars;
      const sx = (s - 1) * 40;
      const star = this.add.star(
        sx,
        starsY,
        5,
        8,
        17,
        filled ? 0xe3c87f : 0x161922,
        1
      ).setStrokeStyle(1.5, filled ? 0xffd76a : 0x4a4436);
      starObjects.push(star);
    }

    // Detail statistik tersimpan
    const infoY = starsY + 34;
    const totalCoins = Array.isArray(cfg.coins) ? cfg.coins.length : 0;
    let statLine1 = 'Belum diselesaikan';
    let statLine2 = `Koin tersedia: ${totalCoins} koin`;
    let statColor = C.dim;

    if (rating) {
      statLine1 = `Koin Terbaik: ${rating.bestCoins}/${rating.totalCoins} (${rating.coinPercent}%)`;
      statLine2 = `Kematian: ${rating.minDeaths}   •   Rating: ${rating.stars}/3★`;
      statColor = C.text;
    }

    const line1Text = this.add.text(0, infoY, statLine1, {
      fontFamily: serif,
      fontSize: '13px',
      color: statColor,
      align: 'center'
    }).setOrigin(0.5);

    const line2Text = this.add.text(0, infoY + 24, statLine2, {
      fontFamily: serif,
      fontSize: '12px',
      color: rating ? C.gold : C.dim,
      align: 'center'
    }).setOrigin(0.5);

    // Tombol Main / Ulangi
    const btnY = h / 2 - 32;
    const btnW = Math.min(176, w - 36);
    const btnBg = this.add.rectangle(0, btnY, btnW, 34, 0x14161c, 1)
      .setStrokeStyle(1, C.goldSoft);
    const btnLabel = this.add.text(0, btnY, rating ? 'MAIN ULANG' : 'MAINKAN', {
      fontFamily: serif,
      fontSize: '13px',
      fontStyle: 'bold',
      color: C.gold,
      letterSpacing: 1
    }).setOrigin(0.5);

    container.add([
      bg,
      thumb,
      thumbShade,
      tagText,
      nameText,
      ...starObjects,
      line1Text,
      line2Text,
      btnBg,
      btnLabel
    ]);

    container.setSize(w, h);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerover', () => {
      this.setSelected(idx);
    });
    container.on('pointerdown', () => {
      this.setSelected(idx);
      this.startLevel(levelNum);
    });

    return { levelNum, container, bg, btnBg, btnLabel };
  }

  setSelected(idx) {
    this.selectedIdx = Phaser.Math.Clamp(idx, 0, LEVELS.length - 1);
    this.cards.forEach((c, i) => {
      const active = i === this.selectedIdx;
      c.bg.setFillStyle(active ? C.panelHover : C.panel, 0.96);
      c.bg.setStrokeStyle(active ? 2 : 1.5, active ? C.goldSoft : C.line);
      c.btnBg.setFillStyle(active ? 0x222633 : 0x14161c, 1);
      c.btnLabel.setColor(active ? C.goldBright : C.gold);
    });
  }

  update() {
    const left = Phaser.Input.Keyboard.JustDown(this.keyLeft) || Phaser.Input.Keyboard.JustDown(this.keyA);
    const right = Phaser.Input.Keyboard.JustDown(this.keyRight) || Phaser.Input.Keyboard.JustDown(this.keyD);
    const confirm = Phaser.Input.Keyboard.JustDown(this.keyEnter) || Phaser.Input.Keyboard.JustDown(this.keySpace);
    const esc = Phaser.Input.Keyboard.JustDown(this.keyEsc);

    if (left) {
      AudioManager.playButtonClick();
      this.setSelected((this.selectedIdx - 1 + LEVELS.length) % LEVELS.length);
    } else if (right) {
      AudioManager.playButtonClick();
      this.setSelected((this.selectedIdx + 1) % LEVELS.length);
    } else if (confirm) {
      this.startLevel(LEVELS[this.selectedIdx]);
    } else if (esc) {
      this.goBack();
    }
  }

  startLevel(levelNum) {
    AudioManager.playButtonClick();
    this.cameras.main.fade(280, 0, 0, 0);
    this.time.delayedCall(300, () => {
      this.scene.start('GameScene', { level: levelNum, score: 0, mode: 'practice' });
    });
  }

  goBack() {
    AudioManager.playButtonClick();
    this.cameras.main.fade(220, 0, 0, 0);
    this.time.delayedCall(240, () => {
      this.scene.start('TitleScene');
    });
  }
}
