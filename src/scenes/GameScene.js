import Phaser from 'phaser';
import Player from '../entities/Player.js';
import Ghost from '../entities/Ghost.js';
import AudioManager from '../utils/AudioManager.js';
import DifficultyManager from '../utils/DifficultyManager.js';
import { LEVEL_CONFIGS } from '../config/levels.js';
import { EditorStore } from '../editor/editorStore.js';
import SaveManager from '../utils/SaveManager.js';
import SkinManager, { GOAL_COIN_BONUS } from '../utils/SkinManager.js';
import {
  JAMU_AURA_MS,
  COMBO_CHAIN_MS,
  COMBO_MAX,
  calculateLevelRating
} from '../config/gameBalance.js';


export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.currentLevel = data.level || 1;
    this.levelStartScore = data.score || 0;
    this.score = this.levelStartScore;
    this.levelConfig = EditorStore.getLevel(this.currentLevel);
  }

  create() {
    // 1. Integrasi Musik Latar Asli (BGM) sesuai level yang berjalan secara looping
    const bgmKey = this.currentLevel === 1 ? 'bgm_level_1' : (this.currentLevel === 2 ? 'bgm_level_2' : 'bgm_level_3');
    AudioManager.playMusic(this, bgmKey, true);

    // 2. Status Game & Koleksi per Level
    this.totalCoins = 0;
    this.collectedCoins = 0;
    this.totalJamus = 0;
    this.collectedJamus = 0;
    this.deathCount = 0;
    this.isLevelCompleted = false;
    this.playerLives = DifficultyManager.settings.lives; // nyawa mengikuti tingkat kesulitan

    // COMBO KOIN: ambil beruntun <2 detik = multiplier x2..x4 (maks 4),
    // pecah saat kena hantu atau berhenti mengambil
    this.comboMultiplier = 1;
    this.comboTimer = 0;
    this.comboText = null;

    // AURA TOLAK BALA: aktif 6 detik setelah mengambil jamu —
    // pemain kebal dan menyentuh hantu justru menghilangkannya (+50)
    this.jamuAuraTime = 0;
    this.jamuAuraFx = null;

    // Reset status jeda — scene instance dipakai ulang antar permainan,
    // tanpa ini tombol MENU bisa mati setelah keluar-masuk permainan
    this.isPaused = false;

    // 3. Dimensi Dunia Gameplay Diperpanjang (4860px — 3 panel latar)
    this.levelWidth = 4860;
    this.levelHeight = 540;
    this.spawnPoint = this.levelConfig.spawnPoint || { x: 100, y: 320 };

    this.physics.world.setBounds(0, 0, this.levelWidth, this.levelHeight + 250);

    // 3b. Perpanjangan Visual Dunia (fullscreen): langit di atas & bumi gelap di bawah
    this.createWorldExtents();

    // 4. Background Panorama Menyatu (2 Panel Mulus)
    this.createBackground();

    // 5. Platform & Lantai Segmen Solid Dua Arah Mengikuti Kontur
    this.createPlatforms();

    // 6. Celah Jurang Alami: Bebas kotak/persegi panjang gelap, memperlihatkan background asli secara natural
    this.createChasms();

    // 7. Penanda Tujuan Akhir (Posko KKN Proporsional)
    this.createGoal();

    // 8. Karakter Mahasiswa KKN
    this.player = new Player(this, this.spawnPoint.x, this.spawnPoint.y);

    // 9. Tabrakan Pemain dengan Platform & Lantai
    this.physics.add.collider(this.player, this.platforms);

    // 10. Musuh Hantu Kuntilanak (Hitbox Adil & Patroli Halus)
    this.createGhosts();

    // 10b. Checkpoint titik aman (bendera emas)
    this.createCheckpoints();

    // 11. Objek Koleksi (Koin Emas & Botol Jamu dengan Hitbox Presisi)
    this.createCollectibles();

    // 12. Kamera Mengikuti Karakter Sepanjang Level
    this.setupCamera();

    // 13. HUD Horor Rapi, Kompak, & Akses Cepat Pengaturan Suara
    this.createHUD();

    // 14. Tombol Pintas & Kontrol Level
    this.key1 = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE);
    this.key2 = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO);
    this.key3 = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE);
    this.keyR = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);
    this.keyM = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);
    this.keyEsc = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    this.keyP = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
    this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyEnter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
  }

  update(time, delta) {
    // Pintasan menu jeda (ESC / P) atau suara langsung (M)
    if (Phaser.Input.Keyboard.JustDown(this.keyEsc) || Phaser.Input.Keyboard.JustDown(this.keyP)) {
      this.openPauseMenu();
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.keyM)) {
      this.openAudioSettings();
      return;
    }

    // Navigasi cepat tombol 1, 2, 3 untuk beralih level saat pengujian
    if (Phaser.Input.Keyboard.JustDown(this.key1) && this.currentLevel !== 1) {
      this.switchLevel(1, 0);
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.key2) && this.currentLevel !== 2) {
      this.switchLevel(2, 0);
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.key3) && this.currentLevel !== 3) {
      this.switchLevel(3, 0);
      return;
    }

    if (this.isLevelCompleted) {
      if (Phaser.Input.Keyboard.JustDown(this.keySpace) || Phaser.Input.Keyboard.JustDown(this.keyEnter)) {
        if (this.currentLevel < 3) {
          this.switchLevel(this.currentLevel + 1, this.score);
        } else {
          // Menuju Cerita Penutup (Ending Story) setelah Level 3 selesai
          this.goToEndingStory();
        }
      } else if (Phaser.Input.Keyboard.JustDown(this.keyR)) {
        this.switchLevel(this.currentLevel, this.levelStartScore);
      }
      return;
    }

    // Tombol R untuk restart level manual saat sedang bermain
    if (Phaser.Input.Keyboard.JustDown(this.keyR) && !this.player.isDead) {
      this.resetLevelProgress();
      return;
    }

    if (!this.player) return;

    // Perbarui pergerakan & animasi karakter
    this.player.update(time, delta);

    // Perbarui pergerakan patroli hantu
    if (this.ghosts) {
      this.ghosts.getChildren().forEach(ghost => ghost.update());
    }

    // Tick combo koin & aura jamu (berbasis waktu nyata, bukan frame)
    if (!this.isPaused) {
      if (this.comboTimer > 0) {
        this.comboTimer -= delta;
        if (this.comboTimer <= 0) {
          this.comboTimer = 0;
          this.comboMultiplier = 1;
        }
      }
      this.updateComboHud(delta);
      this.updateJamuAura(delta);
    }

    // Deteksi jika pemain terperosok ke dalam jurang
    if (this.player.y > this.levelHeight + 20 && !this.player.isDead) {
      this.handlePlayerFall();
    }
  }

  /**
   * Menampilkan gambar background panorama 3240px:
   * Menggabungkan 2 panel gambar resmi berdampingan secara mulus.
   */
  createBackground() {
    const bgWidth = 1616; // 3 x 1616 = 4848px, menutup dunia 4860px

    const bg1 = this.add.image(0, 0, this.levelConfig.bgKey)
      .setOrigin(0, 0)
      .setDisplaySize(bgWidth, this.levelHeight)
      .setScrollFactor(1)
      .setDepth(0);

    const bg2 = this.add.image(bgWidth, 0, this.levelConfig.bgKey)
      .setOrigin(0, 0)
      .setDisplaySize(bgWidth, this.levelHeight)
      .setFlipX(true)
      .setScrollFactor(1)
      .setDepth(0);

    // Panel ketiga: tanpa flip agar tepi kanan tidak menyambung pola dengan panel 1
    const bg3 = this.add.image(bgWidth * 2, 0, this.levelConfig.bgKey)
      .setOrigin(0, 0)
      .setDisplaySize(bgWidth, this.levelHeight)
      .setScrollFactor(1)
      .setDepth(0);

    if (this.levelConfig.ambientColor) {
      bg1.setTint(this.levelConfig.ambientColor);
      bg2.setTint(this.levelConfig.ambientColor);
      bg3.setTint(this.levelConfig.ambientColor);
    }
  }

  /**
   * Perpanjangan visual dunia untuk layar penuh:
   * area di atas y=0 (langit malam) dan di bawah y=540 (bumi gelap)
   * diisi warna senada agar tidak tampak ruang kosong saat
   * viewport lebih tinggi dari desain 960x540.
   */
  createWorldExtents() {
    this.add.rectangle(this.levelWidth / 2, -900, this.levelWidth, 1800, 0x101820).setDepth(-1);
    this.add.rectangle(this.levelWidth / 2, 540 + 900, this.levelWidth, 1800, 0x05070a).setDepth(-1);
  }

  /**
   * Platform & Lantai Segmen Solid Dua Arah:
   * Mengikuti kontur visual lingkungan spesifik di tiap level:
   * - Kepala membentur dari bawah
   * - Mendarat & berdiri di atas permukaan
   * - Menahan benturan samping
   */
  createPlatforms() {
    this.platforms = this.physics.add.staticGroup();

    const groundThickness = 220;
    const grounds = this.levelConfig.grounds || [{ start: 0, end: this.levelWidth, y: 373 }];

    grounds.forEach(seg => {
      const width = seg.end - seg.start;
      const centerX = seg.start + width / 2;
      const segY = seg.y !== undefined ? seg.y : (this.levelConfig.groundY || 373);

      const groundCol = this.add.rectangle(
        centerX,
        segY + groundThickness / 2,
        width,
        groundThickness,
        0x000000,
        0
      );
      this.physics.add.existing(groundCol, true);
      groundCol.body.checkCollision.none = false;
      groundCol.body.checkCollision.up = true;
      groundCol.body.checkCollision.down = true;
      groundCol.body.checkCollision.left = true;
      groundCol.body.checkCollision.right = true;
      this.platforms.add(groundCol);
    });

    const platformList = this.levelConfig.platforms || [];
    platformList.forEach(p => {
      this.addPlatform(p.x, p.y, p.w, p.h);
    });
  }

  /**
   * Menambahkan pijakan melayang solid dua arah
   * menggunakan aset resmi pijakan.png dengan hitbox presisi pada rumput.
   */
  addPlatform(x, y, width, height) {
    const img = this.add.image(x, y, 'pijakan');
    img.setDisplaySize(width, height);
    img.setDepth(3);

    const grassOffsetY = height * 0.16;
    const surfaceY = y - height / 2 + grassOffsetY;
    const bodyHeight = height - grassOffsetY;
    const bodyWidth = width * 0.94;

    const collider = this.add.rectangle(
      x,
      surfaceY + bodyHeight / 2,
      bodyWidth,
      bodyHeight,
      0x000000,
      0
    );

    this.physics.add.existing(collider, true);

    collider.body.checkCollision.none = false;
    collider.body.checkCollision.up = true;
    collider.body.checkCollision.down = true;
    collider.body.checkCollision.left = true;
    collider.body.checkCollision.right = true;

    this.platforms.add(collider);
  }

  /**
   * Desain Tampilan Lubang/Jurang Alami:
   * - Membuat celah jurang terlihat jelas sebagai lubang yang dalam agar tidak
   *   menyaru dengan gambar latar belakang yang menerus.
   * - Menggunakan dinding tebing organik, rongga kedalaman bertingkat, patahan
   *   jembatan/akar/batu sesuai tema level, serta kabut/air lembut di dasar
   *   jurang — tanpa kotak polos dan tanpa merusak pemandangan latar di atasnya.
   */
  createChasms() {
    const chasms = this.levelConfig.chasms || [];
    const g = this.add.graphics();
    g.setDepth(2);

    const THEMES = {
      bridge_collapse: {
        pitOuter: 0x090b0f,
        pitInner: 0x040608,
        wallDark: 0x2d1e13,
        wallMid: 0x4b321f,
        rimHighlight: 0x628532,
        plankColor: 0x855424,
        plankDark: 0x4e3015,
        mistColor: 0x7ea6bd,
        mistAlpha: 0.16
      },
      cliff_fracture: {
        pitOuter: 0x06090d,
        pitInner: 0x030507,
        wallDark: 0x1a1714,
        wallMid: 0x2c241d,
        rimHighlight: 0x5c8056,
        plankColor: 0x3a2618,
        plankDark: 0x23160d,
        mistColor: 0x9ab4cf,
        mistAlpha: 0.14
      },
      temple_ruin: {
        pitOuter: 0x08070b,
        pitInner: 0x030305,
        wallDark: 0x202127,
        wallMid: 0x393b42,
        rimHighlight: 0x78615b,
        plankColor: 0x4b4d55,
        plankDark: 0x2b2c32,
        mistColor: 0x8c5a63,
        mistAlpha: 0.15
      }
    };

    const defaultType = this.currentLevel === 1
      ? 'bridge_collapse'
      : (this.currentLevel === 2 ? 'cliff_fracture' : 'temple_ruin');

    chasms.forEach(ch => {
      const left = ch.left;
      const right = ch.right;
      const gapW = Math.max(24, right - left);
      const leftY = ch.leftY !== undefined ? ch.leftY : (this.levelConfig.groundY || 373);
      const rightY = ch.rightY !== undefined ? ch.rightY : (this.levelConfig.groundY || 373);
      const wallBottomY = Math.min(this.levelHeight - 28, Math.max(leftY, rightY) + 140);
      const bottomY = this.levelHeight;
      const theme = THEMES[ch.type || defaultType] || THEMES[defaultType];

      // 1. Rongga jurang organik (taper & bertakik mengikuti kontur tebing)
      g.fillStyle(theme.pitOuter, 0.72);
      g.fillPoints([
        { x: left - 2, y: leftY + 2 },
        { x: right + 2, y: rightY + 2 },
        { x: right + 5, y: rightY + 46 },
        { x: right - 2, y: wallBottomY - 22 },
        { x: right - 8, y: bottomY - 12 },
        { x: left + 8, y: bottomY - 12 },
        { x: left + 2, y: wallBottomY - 22 },
        { x: left - 5, y: leftY + 46 }
      ], true);

      // Bayangan terdalam di tengah celah
      const inset = Math.min(18, gapW * 0.18);
      g.fillStyle(theme.pitInner, 0.84);
      g.fillPoints([
        { x: left + inset, y: leftY + 14 },
        { x: right - inset, y: rightY + 14 },
        { x: right - inset * 0.6, y: wallBottomY - 24 },
        { x: right - inset * 1.1, y: bottomY - 18 },
        { x: left + inset * 1.1, y: bottomY - 18 },
        { x: left + inset * 0.6, y: wallBottomY - 24 }
      ], true);

      // 2. Dinding tebing patahan kiri & kanan (berakhir menyatu dengan kabut/air bawah)
      g.fillStyle(theme.wallDark, 0.94);
      g.fillPoints([
        { x: left - 18, y: leftY + 1 },
        { x: left + 3, y: leftY + 2 },
        { x: left + 8, y: leftY + 34 },
        { x: left + 2, y: leftY + 76 },
        { x: left + 6, y: wallBottomY - 10 },
        { x: left - 4, y: wallBottomY + 8 },
        { x: left - 16, y: wallBottomY + 4 }
      ], true);
      g.fillPoints([
        { x: right + 18, y: rightY + 1 },
        { x: right - 3, y: rightY + 2 },
        { x: right - 8, y: rightY + 34 },
        { x: right - 2, y: rightY + 76 },
        { x: right - 6, y: wallBottomY - 10 },
        { x: right + 4, y: wallBottomY + 8 },
        { x: right + 16, y: wallBottomY + 4 }
      ], true);

      // Lapisan tebing bagian atas yang sedikit lebih terang
      g.fillStyle(theme.wallMid, 0.92);
      g.fillPoints([
        { x: left - 15, y: leftY + 2 },
        { x: left + 2, y: leftY + 2 },
        { x: left + 5, y: leftY + 26 },
        { x: left - 4, y: leftY + 56 },
        { x: left - 15, y: leftY + 56 }
      ], true);
      g.fillPoints([
        { x: right + 15, y: rightY + 2 },
        { x: right - 2, y: rightY + 2 },
        { x: right - 5, y: rightY + 26 },
        { x: right + 4, y: rightY + 56 },
        { x: right + 15, y: rightY + 56 }
      ], true);

      // Garis tepi alami di bibir kiri & kanan agar batas pijakan terbaca jelas
      g.fillStyle(theme.rimHighlight, 0.95);
      g.fillRoundedRect(left - 18, leftY - 2, 21, 5, 2);
      g.fillRoundedRect(right - 3, rightY - 2, 21, 5, 2);

      // 3. Detail tematik per jenis jurang
      if ((ch.type || defaultType) === 'bridge_collapse') {
        // Papan/gelondong jembatan bambu patah menjorok ke celah
        g.fillStyle(theme.plankColor, 0.95);
        g.fillPoints([
          { x: left - 10, y: leftY - 2 },
          { x: left + 16, y: leftY },
          { x: left + 13, y: leftY + 6 },
          { x: left - 10, y: leftY + 5 }
        ], true);
        g.fillPoints([
          { x: right + 10, y: rightY - 2 },
          { x: right - 16, y: rightY },
          { x: right - 13, y: rightY + 6 },
          { x: right + 10, y: rightY + 5 }
        ], true);

        // Papan miring terputus menggantung ke bawah
        g.fillStyle(theme.plankDark, 0.92);
        g.fillPoints([
          { x: left + 1, y: leftY + 5 },
          { x: left + 13, y: leftY + 14 },
          { x: left + 9, y: leftY + 18 },
          { x: left - 2, y: leftY + 9 }
        ], true);
        g.fillPoints([
          { x: right - 1, y: rightY + 5 },
          { x: right - 13, y: rightY + 14 },
          { x: right - 9, y: rightY + 18 },
          { x: right + 2, y: rightY + 9 }
        ], true);

        // Tonggak pagar bambu patah di kedua bibir jembatan (14px)
        g.fillStyle(theme.plankColor, 0.95);
        g.fillRect(left - 6, leftY - 14, 4, 14);
        g.fillRect(right + 2, rightY - 14, 4, 14);
        g.lineStyle(1.5, theme.plankDark, 0.9);
        g.strokeLineShape(new Phaser.Geom.Line(left - 4, leftY - 11, left + 5, leftY - 5));
        g.strokeLineShape(new Phaser.Geom.Line(right + 4, rightY - 11, right - 5, rightY - 5));

        // Riak air lembut di dasar celah jembatan
        g.lineStyle(1.5, theme.mistColor, 0.25);
        g.strokeLineShape(new Phaser.Geom.Line(left + 12, bottomY - 34, right - 12, bottomY - 34));
        g.strokeLineShape(new Phaser.Geom.Line(left + 22, bottomY - 22, right - 22, bottomY - 22));
      } else if ((ch.type || defaultType) === 'cliff_fracture') {
        // Akar pohon menjuntai di dinding tebing hutan
        g.lineStyle(2, theme.plankColor, 0.9);
        g.strokeLineShape(new Phaser.Geom.Line(left + 1, leftY + 4, left + 7, leftY + 34));
        g.strokeLineShape(new Phaser.Geom.Line(left - 4, leftY + 6, left + 2, leftY + 44));
        g.strokeLineShape(new Phaser.Geom.Line(right - 1, rightY + 4, right - 7, rightY + 34));
        g.strokeLineShape(new Phaser.Geom.Line(right + 4, rightY + 6, right - 2, rightY + 44));

        // Tonggak kayu / batu kecil di tepi jurang hutan
        g.fillStyle(theme.plankColor, 0.95);
        g.fillRect(left - 6, leftY - 12, 4, 12);
        g.fillRect(right + 2, rightY - 12, 4, 12);
      } else {
        // Pecahan ubin andesit candi menjorok di kedua sisi retakan
        g.fillStyle(theme.plankColor, 0.95);
        g.fillPoints([
          { x: left - 12, y: leftY - 2 },
          { x: left + 11, y: leftY },
          { x: left + 7, y: leftY + 7 },
          { x: left - 12, y: leftY + 6 }
        ], true);
        g.fillPoints([
          { x: right + 12, y: rightY - 2 },
          { x: right - 11, y: rightY },
          { x: right - 7, y: rightY + 7 },
          { x: right + 12, y: rightY + 6 }
        ], true);

        // Sisa patok batu candi rendah di tepi retakan
        g.fillStyle(theme.plankDark, 0.95);
        g.fillRect(left - 7, leftY - 12, 6, 12);
        g.fillRect(right + 1, rightY - 12, 6, 12);
        g.fillStyle(theme.rimHighlight, 0.8);
        g.fillRect(left - 7, leftY - 12, 6, 2);
        g.fillRect(right + 1, rightY - 12, 6, 2);
      }

      // 4. Kabut lembut di bagian bawah celah agar menyatu natural dengan latar bawah
      g.fillStyle(theme.mistColor, theme.mistAlpha);
      g.fillEllipse(left + gapW / 2, bottomY - 28, gapW * 0.88, 36);
      g.fillStyle(theme.mistColor, theme.mistAlpha * 0.7);
      g.fillEllipse(left + gapW / 2, bottomY - 46, gapW * 0.65, 22);
    });
  }

  /**
   * Penanda Tujuan Akhir: Posko KKN (Proporsional & Seimbang)
   */
  createGoal() {
    const goalX = this.levelConfig.goalX || 3050;
    const goalY = this.levelConfig.goalY || this.levelConfig.groundY || 370;

    this.posko = this.add.image(goalX, goalY, 'posko');
    this.posko.setOrigin(0.5, 1);
    this.posko.setDisplaySize(170, 85);
    this.posko.setDepth(2);

    this.poskoGoalZone = this.add.zone(goalX, goalY - 45, 80, 80);
    this.physics.add.existing(this.poskoGoalZone, true);

    this.tweens.add({
      targets: this.posko,
      alpha: { from: 0.92, to: 1 },
      duration: 1200,
      yoyo: true,
      repeat: -1
    });

    this.add.text(goalX, goalY - 96, '🏁 POSKO KKN', {
      fontSize: '11px',
      color: '#fbbf24',
      fontStyle: 'bold',
      fontFamily: 'sans-serif',
      backgroundColor: 'rgba(5, 10, 20, 0.75)',
      padding: { x: 5, y: 2 }
    }).setOrigin(0.5).setDepth(3);
  }

  /**
   * Checkpoint: bendera batang kayu di titik aman sepanjang rute.
   * Disentuh = aktif (kain menyala emas). Jatuh/nyawa habis sesudahnya
   * = pemain muncul kembali di bendera terakhir, bukan ke awal level.
   */
  createCheckpoints() {
    this.checkpointList = this.levelConfig.checkpoints || [];
    this.checkpointFlags = [];
    this.lastCheckpoint = null;

    this.checkpointList.forEach(cp => {
      const pole = this.add.rectangle(cp.x, cp.y - 28, 4, 56, 0x6b5335).setDepth(2);
      const flag = this.add.polygon(cp.x + 2, cp.y - 52, [0, 0, 34, 7, 0, 14], 0x726558).setDepth(2);
      const halo = this.add.circle(cp.x, cp.y - 52, 26, 0xe3c87f, 0.0).setDepth(1);
      const marker = { x: cp.x, y: cp.y - 6, pole, flag, halo, active: false };
      this.checkpointFlags.push(marker);

      // Zona sentuhan checkpoint
      const zone = this.add.zone(cp.x, cp.y - 40, 56, 90);
      this.physics.add.existing(zone, true);
      this.physics.add.overlap(this.player, zone, () => this.activateCheckpoint(marker));
    });
  }

  /** Nyalakan checkpoint yang disentuh pemain */
  activateCheckpoint(cp) {
    if (cp.active) return;
    cp.active = true;
    this.lastCheckpoint = cp;

    cp.flag.setFillStyle(0xe3c87f);
    cp.halo.setFillStyle(0xe3c87f, 0.18);
    this.tweens.add({
      targets: cp.halo,
      scale: { from: 0.85, to: 1.15 },
      alpha: { from: 0.22, to: 0.08 },
      duration: 900,
      yoyo: true,
      repeat: -1
    });

    AudioManager.playJamu();
    this.showFloatingText(cp.x, cp.y - 78, 'CHECKPOINT', '#e3c87f');
  }

  /** Titik muncul kembali: checkpoint terakhir yang dicapai, atau spawn awal */
  getRespawnPoint() {
    if (this.lastCheckpoint) {
      return { x: this.lastCheckpoint.x, y: this.lastCheckpoint.y - 10 };
    }
    return this.spawnPoint;
  }

  /**
   * Musuh Hantu Kuntilanak:
   * Skala seimbang (~66px) dan hitbox ramping di inti tubuh (tidak curang pada rambut)
   */
  createGhosts() {
    this.ghosts = this.add.group();

    const ghostList = this.levelConfig.ghosts || [];
    const diffSpeed = DifficultyManager.settings.ghostSpeed;
    ghostList.forEach(gCfg => {
      // Kecepatan patroli dikalikan tingkat kesulitan aktif
      const ghost = new Ghost(this, gCfg.x, gCfg.y, gCfg.patrol, gCfg.speed * diffSpeed);
      this.ghosts.add(ghost);
    });

    this.physics.add.overlap(this.player, this.ghosts, this.handlePlayerHitGhost, null, this);
  }

  /**
   * Objek Koleksi Proporsional dengan Hitbox Presisi:
   * Koin emas dan botol jamu hanya terambil jika karakter benar-benar menyentuhnya.
   */
  createCollectibles() {
    // 1. Koin Emas (Proporsional 18x16 px)
    this.coins = this.physics.add.group({
      allowGravity: false,
      immovable: true
    });

    const coinList = this.levelConfig.coins || [];
    this.totalCoins = coinList.length;

    coinList.forEach(pos => {
      const coin = this.coins.create(pos.x, pos.y, 'coin');
      coin.initialY = pos.y;
      coin.isCollected = false;
      coin.setDisplaySize(18, 16);
      coin.setDepth(5);

      this.tweens.add({
        targets: coin,
        y: pos.y - 5,
        duration: 800 + Math.random() * 400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    });

    this.physics.add.overlap(
      this.player,
      this.coins,
      this.collectCoin,
      this.checkCoinOverlap,
      this
    );

    // 2. Botol Jamu (Proporsional 20x26 px)
    this.jamus = this.physics.add.group({
      allowGravity: false,
      immovable: true
    });

    const jamuList = this.levelConfig.jamus || [];
    this.totalJamus = jamuList.length;

    jamuList.forEach(pos => {
      const jamu = this.jamus.create(pos.x, pos.y, 'jamu');
      jamu.initialY = pos.y;
      jamu.isCollected = false;
      jamu.setDisplaySize(20, 26);
      jamu.setDepth(5);

      this.tweens.add({
        targets: jamu,
        y: pos.y - 6,
        duration: 900 + Math.random() * 300,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    });

    this.physics.add.overlap(
      this.player,
      this.jamus,
      this.collectJamu,
      this.checkJamuOverlap,
      this
    );

    this.physics.add.overlap(this.player, this.poskoGoalZone, this.reachGoal, null, this);
  }

  checkCoinOverlap(player, coin) {
    if (!coin.active || coin.isCollected || player.isDead) return false;

    const pBody = player.body;
    const coinX = coin.x;
    const coinY = coin.y;
    const coinRadius = 6.5;

    const closestX = Phaser.Math.Clamp(coinX, pBody.x, pBody.right);
    const closestY = Phaser.Math.Clamp(coinY, pBody.y, pBody.bottom);

    const dx = coinX - closestX;
    const dy = coinY - closestY;

    return (dx * dx + dy * dy) <= (coinRadius * coinRadius);
  }

  collectCoin(player, coin) {
    if (!coin.active || coin.isCollected) return;
    coin.isCollected = true;
    coin.disableBody(true, true);

    AudioManager.playCoin();

    this.collectedCoins += 1;

    // COMBO: koin beruntun <2 detik menaikkan multiplier x2..x4 (maks 4)
    this.comboTimer = COMBO_CHAIN_MS;
    if (this.comboMultiplier < COMBO_MAX) this.comboMultiplier += 1;
    const gained = 10 * this.comboMultiplier;
    this.score += gained;
    this.updateHUD();

    if (this.comboMultiplier >= 2) {
      this.showFloatingText(coin.x, coin.y - 10, `+${gained} (x${this.comboMultiplier})`, '#ffd700');
    } else {
      this.showFloatingText(coin.x, coin.y - 10, '+10', '#ffd700');
    }
  }

  checkJamuOverlap(player, jamu) {
    if (!jamu.active || jamu.isCollected || player.isDead) return false;

    const pBody = player.body;
    const jLeft = jamu.x - 7;
    const jRight = jamu.x + 7;
    const jTop = jamu.y - 10;
    const jBottom = jamu.y + 10;

    return pBody.right >= jLeft && pBody.x <= jRight && pBody.bottom >= jTop && pBody.y <= jBottom;
  }

  collectJamu(player, jamu) {
    if (!jamu.active || jamu.isCollected) return;
    jamu.isCollected = true;
    jamu.disableBody(true, true);

    AudioManager.playJamu();

    this.score += 50;
    this.collectedJamus += 1;
    this.updateHUD();

    this.showFloatingText(jamu.x, jamu.y - 10, 'JAMU +50', '#9cc98a');

    // AURA TOLAK BALA: 6 detik kebal + memburu hantu
    this.activateJamuAura();
  }

  /** Aktifkan aura Tolak Bala: cincin hijau mengikuti pemain + bar timer HUD */
  activateJamuAura() {
    this.jamuAuraTime = JAMU_AURA_MS;

    if (!this.jamuAuraFx) {
      this.jamuAuraFx = this.add.ellipse(this.player.x, this.player.y, 64, 82)
        .setStrokeStyle(3, 0x9cc98a, 0.9)
        .setDepth(9);
    } else {
      this.jamuAuraFx.setVisible(true).setAlpha(1);
    }

    if (!this.auraBarBg) {
      this.auraBarBg = this.add.rectangle(0, 0, 132, 8, 0x000000, 0.45)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(101).setVisible(false);
      this.auraBarFill = this.add.rectangle(0, 0, 128, 4, 0x9cc98a, 1)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(102).setVisible(false);
    }
    this.auraBarBg.setVisible(true);
    this.auraBarFill.setVisible(true);

    this.showFloatingText(this.player.x, this.player.y - 46, 'TOLAK BALA!', '#bfe8b0');
  }

  /** Tick aura: ikuti pemain, pudar di detik terakhir, matikan saat habis */
  updateJamuAura(dt) {
    if (!this.jamuAuraFx || this.jamuAuraTime <= 0) return;

    this.jamuAuraTime -= dt;
    const remaining = Math.max(0, this.jamuAuraTime) / JAMU_AURA_MS;

    this.jamuAuraFx.setPosition(this.player.x, this.player.y);
    this.jamuAuraFx.setAlpha(remaining < 0.17 ? remaining / 0.17 : 1);

    const viewW = this.scale.width;
    this.auraBarBg.setPosition(viewW / 2 - 66, 104);
    this.auraBarFill.setPosition(viewW / 2 - 64, 106);
    this.auraBarFill.width = Math.max(2, 128 * remaining);

    if (this.jamuAuraTime <= 0) {
      this.jamuAuraFx.setVisible(false);
      this.auraBarBg.setVisible(false);
      this.auraBarFill.setVisible(false);
      this.showFloatingText(this.player.x, this.player.y - 46, 'Aura memudar...', '#8a8574');
    }
  }

  isAuraActive() {
    return this.jamuAuraTime > 0;
  }

  showFloatingText(x, y, text, color) {
    const popup = this.add.text(x, y, text, {
      fontSize: '13px',
      color: color,
      fontStyle: 'bold',
      fontFamily: 'Georgia, serif',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5).setDepth(20);

    this.tweens.add({
      targets: popup,
      y: y - 25,
      alpha: 0,
      duration: 650,
      ease: 'Power1',
      onComplete: () => popup.destroy()
    });
  }

  reachGoal(player, zone) {
    if (this.isLevelCompleted) return;
    this.isLevelCompleted = true;

    // RATING BINTANG: hitung persentase koin & jumlah kematian pada level ini,
    // lalu simpan rating terbaik melalui SaveManager
    const rating = calculateLevelRating(
      this.collectedCoins,
      this.totalCoins,
      this.deathCount
    );
    const ratingSave = SaveManager.saveLevelRating(this.currentLevel, {
      ...rating,
      score: this.score
    });

    // SAVE SYSTEM: catat progres — save maju ke level berikutnya;
    // bila ini level terakhir, perjalanan tuntas dan save dihapus.
    SaveManager.onLevelCompleted(this.currentLevel, this.score);

    // EKONOMI SKIN: koin level ini masuk dompet + bonus tuntas —
    // bisa dibelanjakan di Toko Skin dari menu utama
    const earned = (this.collectedCoins || 0) * 10 + GOAL_COIN_BONUS;
    SkinManager.addCoins(earned);
    this.showFloatingText(this.player.x, this.player.y - 50,
      `+${earned} KOIN DOMPET`, '#ffd76a');

    AudioManager.playGoal();

    this.player.setVelocity(0, 0);
    this.cameras.main.flash(350, 255, 255, 255);

    const cam = this.cameras.main;
    const centerX = cam.width / 2;
    const centerY = cam.height / 2;

    this.add.rectangle(centerX, centerY, 540, 304, 0x0b0d12, 0.96)
      .setStrokeStyle(1, 0xb39b62)
      .setScrollFactor(0)
      .setDepth(150);

    const isFinalLevel = this.currentLevel >= 3;
    const title = isFinalLevel ? 'PERJALANAN TUNTAS' : `${this.levelConfig.title} SELESAI`;
    const message = isFinalLevel
      ? 'Kamu berhasil menembus seluruh misteri dan tiba di Posko Utama KKN.'
      : `Kamu berhasil melintasi area ${this.levelConfig.title}.`;

    this.add.text(centerX, centerY - 114, title, {
      fontSize: '18px',
      color: '#e3c87f',
      fontStyle: 'bold',
      fontFamily: 'Georgia, serif'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(151);

    // Tampilan 1–3 bintang hasil penyelesaian level
    for (let i = 0; i < 3; i++) {
      const earnedStar = i < rating.stars;
      const sx = centerX + (i - 1) * 48;
      const sy = centerY - 68;
      const starObj = this.add.star(
        sx,
        sy,
        5,
        10,
        20,
        earnedStar ? 0xe3c87f : 0x161922,
        1
      )
        .setStrokeStyle(1.5, earnedStar ? 0xffd76a : 0x4a4436)
        .setScrollFactor(0)
        .setDepth(152);

      if (earnedStar) {
        starObj.setScale(0.2);
        this.tweens.add({
          targets: starObj,
          scale: 1,
          duration: 320,
          delay: i * 160,
          ease: 'Back.easeOut'
        });
      }
    }

    const bestStars = ratingSave.record ? ratingSave.record.stars : rating.stars;
    let ratingStatusText = rating.label;
    let ratingStatusColor = '#d8d0ba';
    if (ratingSave.isNewBest) {
      ratingStatusText = `REKOR BINTANG BARU! • ${rating.label}`;
      ratingStatusColor = '#ffd76a';
    } else if (bestStars > rating.stars) {
      ratingStatusText = `${rating.label}  (Rekor Terbaik: ${bestStars}/3 Bintang)`;
      ratingStatusColor = '#b9c4d4';
    }

    this.add.text(centerX, centerY - 30, ratingStatusText, {
      fontSize: '12px',
      color: ratingStatusColor,
      fontStyle: 'bold',
      fontFamily: 'Georgia, serif'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(151);

    this.add.text(centerX, centerY - 2, message, {
      fontSize: '13px',
      color: '#d8d0ba',
      fontFamily: 'Georgia, serif'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(151);

    this.add.text(
      centerX,
      centerY + 28,
      `SKOR ${this.score}   •   KOIN ${rating.collectedCoins}/${rating.totalCoins} (${rating.coinPercent}%)   •   MATI ${rating.deaths}`,
      {
        fontSize: '12px',
        color: '#b9c4d4',
        fontFamily: 'monospace'
      }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(151);

    const nextPromptText = isFinalLevel
      ? '[SPASI / ENTER] Cerita Penutup   •   [R] Ulangi Level'
      : `[SPASI / ENTER] Level ${this.currentLevel + 1}   •   [R] Ulangi Level`;

    const promptText = this.add.text(centerX, centerY + 62, nextPromptText, {
      fontSize: '11px',
      color: '#8a8574',
      fontFamily: 'Georgia, serif'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(151);

    this.tweens.add({
      targets: promptText,
      alpha: { from: 0.35, to: 1 },
      duration: 600,
      yoyo: true,
      repeat: -1
    });

    // Tombol Ulangi Level (kiri)
    const replayBtn = this.add.container(centerX - 145, centerY + 104).setScrollFactor(0).setDepth(152);
    const replayBg = this.add.rectangle(0, 0, 150, 34, 0x14161c, 1).setStrokeStyle(1, 0x4a4436);
    const replayText = this.add.text(0, 0, 'ULANGI LEVEL', {
      fontSize: '12px',
      color: '#d8d0ba',
      fontStyle: 'bold',
      fontFamily: 'Georgia, serif'
    }).setOrigin(0.5);
    replayBtn.add([replayBg, replayText]);
    replayBtn.setSize(150, 34);
    replayBtn.setInteractive({ useHandCursor: true });
    replayBtn.on('pointerover', () => {
      replayBg.setFillStyle(0x22252e, 1);
      replayText.setColor('#e3c87f');
    });
    replayBtn.on('pointerout', () => {
      replayBg.setFillStyle(0x14161c, 1);
      replayText.setColor('#d8d0ba');
    });
    replayBtn.on('pointerdown', () => {
      AudioManager.playButtonClick();
      this.switchLevel(this.currentLevel, this.levelStartScore);
    });

    // Tombol Lanjut Interaktif (kanan)
    const btnLabel = isFinalLevel ? 'LIHAT CERITA PENUTUP' : `LANJUT KE LEVEL ${this.currentLevel + 1}`;
    const nextBtn = this.add.container(centerX + 65, centerY + 104).setScrollFactor(0).setDepth(152);
    const nextBg = this.add.rectangle(0, 0, 240, 34, 0x14161c, 1).setStrokeStyle(1, 0xb39b62);
    const nextText = this.add.text(0, 0, btnLabel, {
      fontSize: '13px',
      color: '#e3c87f',
      fontStyle: 'bold',
      fontFamily: 'Georgia, serif'
    }).setOrigin(0.5);

    nextBtn.add([nextBg, nextText]);
    nextBtn.setSize(240, 34);
    nextBtn.setInteractive({ useHandCursor: true });

    nextBtn.on('pointerover', () => {
      nextBg.setFillStyle(0x22252e, 1);
      nextText.setColor('#ffd76a');
    });

    nextBtn.on('pointerout', () => {
      nextBg.setFillStyle(0x14161c, 1);
      nextText.setColor('#e3c87f');
    });

    nextBtn.on('pointerdown', () => {
      AudioManager.playButtonClick();
      if (isFinalLevel) {
        this.goToEndingStory();
      } else {
        this.switchLevel(this.currentLevel + 1, this.score);
      }
    });
  }

  goToEndingStory() {
    this.cameras.main.fade(350, 0, 0, 0);
    this.time.delayedCall(380, () => {
      this.scene.start('EndingScene', {
        score: this.score,
        coins: this.collectedCoins,
        jamus: this.collectedJamus
      });
    });
  }

  switchLevel(targetLevel, customScore = null) {
    const nextScore = customScore !== null ? customScore : this.score;
    this.cameras.main.fade(300, 0, 0, 0);
    this.time.delayedCall(320, () => {
      this.scene.restart({ level: targetLevel, score: nextScore });
    });
  }

  resetLevelProgress(resetDeaths = true) {
    this.score = this.levelStartScore;
    this.collectedCoins = 0;
    this.collectedJamus = 0;
    if (resetDeaths) {
      this.deathCount = 0;
    }
    this.playerLives = DifficultyManager.settings.lives;
    this.updateHearts();

    if (this.coins) {
      this.coins.getChildren().forEach(coin => {
        coin.isCollected = false;
        coin.enableBody(true, coin.x, coin.initialY || coin.y, true, true);
        coin.setAlpha(1);
      });
    }

    if (this.jamus) {
      this.jamus.getChildren().forEach(jamu => {
        jamu.isCollected = false;
        jamu.enableBody(true, jamu.x, jamu.initialY || jamu.y, true, true);
        jamu.setAlpha(1);
      });
    }

    if (this.ghosts) {
      this.ghosts.getChildren().forEach(g => g.resetPosition());
      // Hidupkan kembali hantu yang mungkin disapu aura Tolak Bala
      this.ghosts.getChildren().forEach(g => {
        g.setActive(true).setVisible(true);
        if (g.body) g.body.enable = true;
      });
    }

    // Reset bendera checkpoint (restart penuh dari awal level)
    if (this.checkpointFlags) {
      this.checkpointFlags.forEach(f => {
        f.active = false;
        f.flag.setFillStyle(0x726558);
        f.halo.setFillStyle(0xe3c87f, 0.0);
      });
    }
    this.lastCheckpoint = null;

    // Reset combo & aura jamu — restart level berarti mulai dari nol
    this.comboMultiplier = 1;
    this.comboTimer = 0;
    this.jamuAuraTime = 0;
    if (this.jamuAuraFx) this.jamuAuraFx.setVisible(false);
    if (this.auraBarBg) this.auraBarBg.setVisible(false);
    if (this.auraBarFill) this.auraBarFill.setVisible(false);

    const rp = this.getRespawnPoint();
    this.player.respawn(rp.x, rp.y);
    this.updateHUD();
  }

  handlePlayerHitGhost(player, ghost) {
    if (this.player.isDead || this.isLevelCompleted) return;

    // AURA TOLAK BALA: pemain kebal & hantu disapu — hadiah skor +50
    if (this.isAuraActive()) {
      ghost.setActive(false).setVisible(false);
      if (ghost.body) ghost.body.enable = false;
      AudioManager.playGoal(); // fanfare pendek sebagai SFX disapu (sementara)
      this.showFloatingText(ghost.x, ghost.y - 10, 'HANTU DISAPU! +50', '#bfe8b0');
      this.score += 50;
      this.updateHUD();
      return;
    }

    // COMBO PECAH: kena hantu memutus rantai multiplier
    if (this.comboMultiplier > 1) {
      this.comboMultiplier = 1;
      this.comboTimer = 0;
      if (this.comboText) this.comboText.setVisible(false);
    }

    // Sistem 3 nyawa: hit hanya berlaku bila pemain tidak sedang kebal
    const damageAccepted = this.player.takeHit(null);
    if (!damageAccepted) return;

    this.playerLives -= 1;
    this.updateHearts();

    this.cameras.main.shake(250, 0.015);
    this.cameras.main.flash(200, 180, 20, 20);

    if (this.playerLives > 0) {
      this.showFloatingText(this.player.x, this.player.y - 30, `NYAWA -1  (SISA ${this.playerLives})`, '#ef4444');
    } else {
      // Nyawa habis: catat kematian, hentikan kontrol, lalu ulang level dengan nyawa penuh
      this.deathCount += 1;
      this.updateHUD();
      this.player.isDead = true;
      this.showFloatingText(this.player.x, this.player.y - 30, 'NYAWA HABIS', '#ef4444');
      this.cameras.main.fade(280, 0, 0, 0);
      this.time.delayedCall(300, () => {
        this.resetLevelProgress(false);
        this.cameras.main.fadeIn(280, 0, 0, 0);
      });
    }
  }

  handlePlayerFall() {
    // Jatuh ke jurang: +1 kematian, -1 nyawa. Masih ada nyawa → respawn di checkpoint;
    // nyawa habis → restart penuh dari awal level (jumlah kematian tetap tercatat).
    if (this.player.isDead || this.isLevelCompleted) return;

    this.deathCount += 1;
    this.playerLives -= 1;
    this.updateHearts();
    this.updateHUD();
    AudioManager.playFall();

    this.player.die(() => {
      this.cameras.main.fade(280, 0, 0, 0);
      this.time.delayedCall(300, () => {
        if (this.playerLives > 0) {
          const rp = this.getRespawnPoint();
          this.player.respawn(rp.x, rp.y);
          this.showFloatingText(rp.x, rp.y - 40, `SISA NYAWA ${this.playerLives}`, '#e3c87f');
        } else {
          this.resetLevelProgress(false);
        }
        this.cameras.main.fadeIn(280, 0, 0, 0);
      });
    });
  }

  setupCamera() {
    const cam = this.cameras.main;
    // Bounds vertikal diperluas (langit & bumi) agar fullscreen tetap rapi
    cam.setBounds(0, -300, this.levelWidth, this.levelHeight + 460);
    cam.startFollow(this.player, true, 0.08, 0.08);
    cam.setDeadzone(60, 30);

    // Saat jendela berubah ukuran, pertahankan kamera dalam batas
    this.handleViewportResize = () => {
      const viewW = cam.width / cam.zoom;
      const viewH = cam.height / cam.zoom;
      cam.scrollX = Phaser.Math.Clamp(cam.scrollX, 0, Math.max(0, this.levelWidth - viewW));
      cam.scrollY = Phaser.Math.Clamp(cam.scrollY, -300, Math.max(-300, this.levelHeight + 160 - viewH));
    };
    this.scale.on('resize', this.handleViewportResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleViewportResize, this);
    });
  }

  /** HUD combo "COMBO x3" — berkedip pudar mengikuti sisa waktu rantai */
  updateComboHud(dt) {
    if (!this.comboText) {
      this.comboText = this.add.text(0, 0, '', {
        fontFamily: 'Georgia, serif', fontSize: '14px', fontStyle: 'bold',
        color: '#ffd76a', stroke: '#000000', strokeThickness: 4
      }).setOrigin(0, 1).setScrollFactor(0).setDepth(101).setVisible(false);
    }

    if (this.comboMultiplier > 1 && this.comboTimer > 0) {
      const viewW = this.scale.width;
      this.comboText
        .setPosition(viewW / 2 - 40, 100)
        .setText(`COMBO x${this.comboMultiplier}`)
        .setVisible(true)
        .setAlpha(0.55 + 0.45 * (this.comboTimer / COMBO_CHAIN_MS));
    } else {
      this.comboText.setVisible(false);
    }
  }

  createHUD() {
    // HUD bergaya RPG umum: panel gelap transparan, tanpa bingkai mencolok
    this.hudRoot = this.add.container(0, 0).setScrollFactor(0).setDepth(100);

    const panel = this.add.rectangle(14, 14, 300, 84, 0x000000, 0.45)
      .setOrigin(0, 0);
    this.hudRoot.add(panel);

    // Baris 1: nyawa — hati sebanyak pengaturan kesulitan
    this.heartIcons = [];
    const maxLives = DifficultyManager.settings.lives;
    for (let i = 0; i < maxLives; i++) {
      const heart = this.add.image(34 + i * 30, 36, 'hati').setDisplaySize(22, 22);
      this.heartIcons.push(heart);
      this.hudRoot.add(heart);
    }
    this.updateHearts();

    // Baris 2: ikon koin + hitungan, ikon jamu + hitungan
    this.coinIcon = this.add.image(34, 68, 'coin').setDisplaySize(18, 16);
    this.hudCoinText = this.add.text(48, 68, '', {
      fontFamily: 'Georgia, serif', fontSize: '15px', color: '#e8e2cf'
    }).setOrigin(0, 0.5);

    this.jamuIcon = this.add.image(120, 68, 'jamu').setDisplaySize(14, 19);
    this.hudJamuText = this.add.text(140, 68, '', {
      fontFamily: 'Georgia, serif', fontSize: '15px', color: '#cfe0c6'
    }).setOrigin(0, 0.5);

    this.hudRoot.add([this.coinIcon, this.hudCoinText, this.jamuIcon, this.hudJamuText]);

    // Skor & jumlah kematian: rata kanan di dalam panel HUD
    this.hudScoreText = this.add.text(300, 36, '', {
      fontFamily: 'Georgia, serif', fontSize: '15px', color: '#ffd76a', fontStyle: 'bold'
    }).setOrigin(1, 0.5);
    this.hudDeathText = this.add.text(300, 68, '', {
      fontFamily: 'Georgia, serif', fontSize: '13px', color: '#b9b2a0'
    }).setOrigin(1, 0.5);
    this.hudRoot.add([this.hudScoreText, this.hudDeathText]);

    // Tombol MENU di pojok kanan atas layar
    this.menuBtn = this.add.container(0, 0).setScrollFactor(0).setDepth(102);
    const mbBg = this.add.rectangle(0, 0, 92, 30, 0x000000, 0.45).setStrokeStyle(1, 0x4a4436);
    const mbText = this.add.text(0, 0, 'MENU [ESC]', {
      fontFamily: 'Georgia, serif', fontSize: '12px', color: '#e3c87f'
    }).setOrigin(0.5);
    this.menuBtn.add([mbBg, mbText]);
    this.menuBtn.setSize(92, 30);
    this.menuBtn.setInteractive({ useHandCursor: true });
    this.menuBtn.on('pointerover', () => mbBg.setFillStyle(0x2a2d1f, 1));
    this.menuBtn.on('pointerout', () => mbBg.setFillStyle(0x000000, 0.45));
    this.menuBtn.on('pointerdown', () => this.openPauseMenu());

    // Posisi tombol mengikuti lebar jendela & saat resize
    const placeMenuBtn = () => {
      this.menuBtn.setPosition(this.scale.width - 62, 29);
    };
    placeMenuBtn();
    this.scale.on('resize', placeMenuBtn, this);
    this.events.once('shutdown', () => this.scale.off('resize', placeMenuBtn, this));

    // Petunjuk kontrol singkat (akan pudar setelah beberapa detik)
    this.hintText = this.add.text(16, 106,
      '[A/D] Jalan   [W/Spasi] Lompat   [R] Ulang   [ESC] Menu', {
      fontFamily: 'Georgia, serif', fontSize: '11px', color: '#b9b2a0'
    }).setScrollFactor(0).setDepth(101);
    this.tweens.add({
      targets: this.hintText,
      alpha: 0,
      delay: 6000,
      duration: 1200
    });

    this.updateHUD();
  }

  /** Perbarui tampilan tiga hati nyawa */
  updateHearts() {
    if (!this.heartIcons) return;
    this.heartIcons.forEach((heart, i) => {
      if (i < this.playerLives) {
        heart.setAlpha(1).clearTint();   // hati masih penuh
      } else {
        heart.setAlpha(0.25).setTint(0x333333); // hati sudah hilang
      }
    });
  }

  updateHUD() {
    if (!this.hudScoreText) return;
    this.hudCoinText.setText(`${this.collectedCoins}/${this.totalCoins}`);
    this.hudJamuText.setText(`${this.collectedJamus}/${this.totalJamus}`);
    this.hudScoreText.setText(`SKOR ${this.score}`);
    if (this.hudDeathText) {
      this.hudDeathText.setText(`MATI ${this.deathCount}`);
      this.hudDeathText.setColor(this.deathCount > 0 ? '#c96a5a' : '#b9b2a0');
    }
  }

  openPauseMenu() {
    if (this.isPaused || this.isLevelCompleted) return;
    this.isPaused = true;
    this.physics.pause();
    if (this.player) this.player.setVelocity(0, 0);
    this.tweens.pauseAll();
    AudioManager.pauseMusic(); // jeda BGM, posisi lagu tetap tersimpan
    this.scene.launch('PauseMenuScene', { returnScene: 'GameScene' });
    this.scene.pause('GameScene');
  }

  /** Dipanggil oleh PauseMenuScene saat melanjutkan permainan */
  resumeGame() {
    if (!this.isPaused) return;
    this.isPaused = false;
    this.physics.resume();
    this.tweens.resumeAll();
    // Lanjutkan BGM tepat dari posisi terakhir (bukan mengulang dari awal)
    AudioManager.resumeMusic();
  }

  openAudioSettings() {
    if (this.isPaused) return; // suara kini diatur lewat menu jeda
    this.isPaused = true;
    this.physics.pause();
    this.tweens.pauseAll();
    this.scene.launch('AudioSettingsScene', { returnTo: 'GameScene' });
    this.scene.pause('GameScene');
  }
}
