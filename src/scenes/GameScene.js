import {Atmosphere} from "../world/Atmosphere.js";
import {Soundscape} from "../utils/Soundscape.js";
import {FieldHUD} from "../ui/FieldHUD.js";
import {prefs,hintKeys} from "../ui/Preferences.js";
import {rememberStart,finishChapter,medals} from "../story/Journey.js";
import {FieldPack} from "../survival/FieldPack.js";
import {preparePixels} from "../horror/PixelArt.js";
import {HuntSystem} from "../horror/HuntSystem.js";
import {FieldMission} from "../story/FieldMission.js";
import { Exploration } from "../world/Exploration.js";
import Phaser from "../../vendor/phaser-adapter.js";
import { EnvironmentInteraction } from "../gameplay/EnvironmentInteraction.js";
import { TouchControls } from "../ui/TouchControls.js";
import { createBackground, createPlatforms, createGoal, trimDrawList } from "../world/WorldGeometry.js";
import Player from "../entities/Player.js";
import Ghost from "../entities/Ghost.js";
import AudioManager from "../utils/AudioManager.js";
import DifficultyManager from "../utils/DifficultyManager.js";
import { LEVEL_CONFIGS } from "../config/levels.js";
import { EditorStore } from "../editor/editorStore.js";
import SaveManager from "../utils/SaveManager.js";
import SkinManager, { GOAL_COIN_BONUS } from "../utils/SkinManager.js";
import { GameSession } from "../core/GameSession.js";
import { GAME_MODES, WORLD_BOUNDS, validLevel, validMode } from "../core/GameRules.js";
import {
  JAMU_AURA_MS,
  COMBO_CHAIN_MS,
  COMBO_MAX,
  calculateLevelRating
} from "../config/gameBalance.js";


export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data = {}) {
    this.currentLevel = validLevel(data.level);
    const mode = validMode(data.mode);
    // Editor overrides are sandbox-only; never influence campaign/replay rewards.
    this.levelConfig = mode === GAME_MODES.EDITOR
      ? EditorStore.getLevel(this.currentLevel)
      : structuredClone(LEVEL_CONFIGS[this.currentLevel]);
    this.session = new GameSession({ ...data, mode, debug: new URLSearchParams(window.location.search).get('debug') === '1' }, this.levelConfig, DifficultyManager.settings.lives);
    rememberStart(this.session,!!data.resume);
    this.levelStartScore = this.session.world.state.levelStartScore;
    this.score = this.session.world.state.score;
    this.transitioning = false;
  }

  create() {
    // 1. Integrasi Musik Latar Asli (BGM) sesuai level yang berjalan secara looping
    const bgmKey = this.currentLevel === 1 ? 'bgm_level_1' : (this.currentLevel === 2 ? 'bgm_level_2' : 'bgm_level_3');
    AudioManager.playMusic(this, bgmKey, true);

    // 2. Status Game & Koleksi per Level
    this.totalCoins = 0;
    this.chapterCoins=0;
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
    this.auraBarBg = null;
    this.auraBarFill = null;
    this.events.once('shutdown', () => this.session.dispose());

    // Reset status jeda — scene instance dipakai ulang antar permainan,
    // tanpa ini tombol MENU bisa mati setelah keluar-masuk permainan
    this.isPaused = false;

    // The editor retains its full canvas for legacy custom maps.
    this.levelWidth = this.session.mode===GAME_MODES.EDITOR?WORLD_BOUNDS.width:Math.max(...this.levelConfig.grounds.map(g=>g.end));
    this.levelHeight = WORLD_BOUNDS.height;
    this.spawnPoint = this.levelConfig.spawnPoint || { x: 100, y: 320 };

    this.physics.world.setBounds(0, 0, this.levelWidth, this.levelHeight + 250);

    // The scenery, collision shapes and map use the same geometry.
    createBackground(this);
    createPlatforms(this);
    createGoal(this);

    // 8. Karakter Mahasiswa KKN
    preparePixels(this);
    this.quest=null;this.hunt=null;this.pack=null;
    this.exploration=null;
    this.interaction = null;
    this.player = new Player(this, this.spawnPoint.x, this.spawnPoint.y);
    this.interaction = new EnvironmentInteraction(this);

    // 9. Tabrakan Pemain dengan Platform & Lantai
    this.physics.add.collider(this.player, this.platforms);

    // 10. Musuh Hantu Kuntilanak (Hitbox Adil & Patroli Halus)
    this.createGhosts();

    // 10b. Checkpoint titik aman (bendera emas)
    this.createCheckpoints();

    // 11. Objek Koleksi (Koin Emas & Botol Jamu dengan Hitbox Presisi)
    this.createCollectibles();
    this.restoreSession();

    // 12. Kamera Mengikuti Karakter Sepanjang Level
    this.setupCamera();
    trimDrawList(this);

    this.fieldHUD=null;
    this.touchControls = new TouchControls(this,this.player.controls);

    if(this.levelConfig.exploration)this.exploration=new Exploration(this);
    this.hunt=new HuntSystem(this);
    if(this.session.mode===GAME_MODES.CAMPAIGN){
      this.quest=new FieldMission(this);
      this.exploration?.syncLabel();
    }
    if(this.exploration)this.pack=new FieldPack(this);
    this.soundscape=new Soundscape(this);
    this.atmosphere=new Atmosphere(this);
    this.fieldHUD=new FieldHUD(this);
    if(this.session.variant==='gate'&&this.quest?.target==='verdict'&&this.session.world.state.relays===3){
      const gate=this.quest.site;
      this.player.respawn(gate.x-10,gate.y-30);this.cameras.main.centerOn(gate.x,270);this.hunt.protect(2000);
    }
    if(this.session.variant)this.exploration?.notify({replay:'Ulang bab  •  Progres utama aman.',gate:hintKeys('Panggilan terakhir  •  Tekan AKSI atau E di gerbang.'),plus:'Perjalanan+  •  Pola baru dan pengejaran lebih cepat.'}[this.session.variant]);
    this.keyMap=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TAB);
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
    this.saveProgress();
  }

  update(time, delta) {
    if (this.transitioning||this.isPaused) return;
    if(this.exploration&&Phaser.Input.Keyboard.JustDown(this.keyMap)&&!this.isLevelCompleted){
      this.exploration.openMap();return;
    }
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
    if (this.session.mode === GAME_MODES.EDITOR && Phaser.Input.Keyboard.JustDown(this.key1) && this.currentLevel !== 1) {
      this.switchLevel(1, 0);
      return;
    }
    if (this.session.mode === GAME_MODES.EDITOR && Phaser.Input.Keyboard.JustDown(this.key2) && this.currentLevel !== 2) {
      this.switchLevel(2, 0);
      return;
    }
    if (this.session.mode === GAME_MODES.EDITOR && Phaser.Input.Keyboard.JustDown(this.key3) && this.currentLevel !== 3) {
      this.switchLevel(3, 0);
      return;
    }

    if (this.isLevelCompleted) {
      if (Phaser.Input.Keyboard.JustDown(this.keySpace) || Phaser.Input.Keyboard.JustDown(this.keyEnter)) {
        if (this.session.mode === GAME_MODES.EDITOR) {
          this.goToEditor();
        } else if (this.currentLevel < 3) {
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

    // Confirm before discarding chapter progress.
    if (Phaser.Input.Keyboard.JustDown(this.keyR) && !this.player.isDead) {
      this.openPauseMenu(true);
      return;
    }

    if (!this.player) return;

    this.pack?.controls();
    if(this.isPaused)return;
    // Perbarui pergerakan & animasi karakter
    this.player.update(time, delta);
    if(this.isPaused)return;
    this.quest?.update(delta);
    if(this.isPaused)return;
    this.exploration?.update(delta);
    const cam=this.cameras.main;
    const exp=this.exploration,focus=exp&&!exp.world.state.bridgeOpen&&Math.abs(this.player.x-exp.data.switch.x)<260;
    const offset=prefs.steady||this.player.hidden?0:focus?258:Math.max(-85, Math.min(85,this.player.body.velocity.x*.25));
    cam.followOffset.x=Phaser.Math.Linear(cam.followOffset.x,-offset,.08);

    // Perbarui pergerakan patroli hantu
    this.hunt.update(delta);
    this.pack?.update(delta);
    this.fieldHUD?.update();
    this.atmosphere.update(delta);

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
   * Checkpoint: bendera batang kayu di titik aman sepanjang rute.
   * Disentuh = aktif (kain menyala emas). Jatuh saat nyawa tersisa
   * = pemain muncul kembali di bendera terakhir, bukan ke awal level.
   */
  createCheckpoints() {
    this.checkpointList = this.levelConfig.checkpoints || [];
    this.checkpointFlags = [];
    this.lastCheckpoint = null;

    this.checkpointList.forEach((cp, id) => {
      const pole = this.add.rectangle(cp.x, cp.y - 28, 4, 56, 0x6b5335).setDepth(2);
      const flag = this.add.polygon(cp.x + 2, cp.y - 52, [0, 0, 34, 7, 0, 14], 0x726558).setDepth(2);
      const halo = this.add.circle(cp.x, cp.y - 52, 26, 0xe3c87f, 0.0).setDepth(1);
      const marker = { id, x: cp.x, y: cp.y - 6, pole, flag, halo, active: false };
      this.checkpointFlags.push(marker);

      // Zona sentuhan checkpoint
      const zone = this.add.zone(cp.x, cp.y - 40, 56, 90);
      this.physics.add.existing(zone, true);
      this.physics.add.overlap(this.player, zone, () => this.activateCheckpoint(marker));
    });
  }

  /** Nyalakan checkpoint yang disentuh pemain */
  activateCheckpoint(cp) {
    if (this.player.isDead || this.isLevelCompleted || this.transitioning) return;
    if (!this.session.world.reachCheckpoint(cp.id)) return;
    this.lastCheckpoint = cp;
    this.markCheckpoint(cp);
    this.saveProgress();
    AudioManager.playJamu();
    this.showFloatingText(cp.x, cp.y - 78, 'Titik aman', '#e3c87f');
  }

  markCheckpoint(cp) {
    if (cp.active) return;
    cp.active = true;
    cp.flag.setFillStyle(0xe3c87f);
    cp.halo.setFillStyle(0xe3c87f, 0.18);
    cp.tween = this.tweens.add({
      targets: cp.halo,
      scale: { from: 0.85, to: 1.15 },
      alpha: { from: 0.22, to: 0.08 },
      duration: 900,
      yoyo: true,
      repeat: -1
    });

  }

  /** Titik muncul kembali: checkpoint terakhir yang dicapai, atau spawn awal */
  getRespawnPoint() {
    if (this.lastCheckpoint) {
      return { x: this.lastCheckpoint.x, y: this.lastCheckpoint.y - 32 };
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
    ghostList.forEach((gCfg, id) => {
      // Kecepatan patroli dikalikan tingkat kesulitan aktif
      const ghost = new Ghost(this, gCfg.x, gCfg.y, gCfg.patrol, gCfg.speed * diffSpeed,id);
      ghost.worldId = id;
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

    coinList.forEach((pos, id) => {
      const coin = this.coins.create(pos.x, pos.y, 'field-coin');
      coin.worldId = id;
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

    jamuList.forEach((pos, id) => {
      const jamu = this.jamus.create(pos.x, pos.y, 'field-jamu');
      jamu.worldId = id;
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

  // Restore stable snapshot data, not live transient effects/tweens.
  restoreSession() {
    const state = this.session.world.snapshot();
    this.score = state.score;
    this.playerLives = Math.min(DifficultyManager.settings.lives, state.lives);
    this.deathCount = state.deaths;
    this.collectedCoins = state.coins.length;
    this.collectedJamus = state.jamus.length;
    for (const [group, ids] of [[this.coins, state.coins], [this.jamus, state.jamus]]) {
      for (const item of group.getChildren()) {
        if (ids.includes(item.worldId)) { item.isCollected = true; item.disableBody(true, true); }
      }
    }
    for (const ghost of this.ghosts.getChildren()) {
      if (state.ghosts.includes(ghost.worldId)) {
        ghost.setActive(false).setVisible(false);
        if (ghost.body) ghost.body.enable = false;
      }
    }
    for (const cp of this.checkpointFlags) {
      if (state.checkpoints.includes(cp.id)) this.markCheckpoint(cp);
    }
    this.lastCheckpoint = state.checkpoint === null ? null : this.checkpointFlags[state.checkpoint];
    if (this.lastCheckpoint) {
      const rp = this.getRespawnPoint();
      this.player.respawn(rp.x, rp.y);
    }
  }

  syncSession() {
    this.pack?.sync();
    this.session.world.updateVitals({ score: this.score, lives: this.playerLives, deaths: this.deathCount });
  }

  saveProgress() {
    if (this.isLevelCompleted || this.transitioning || this.player?.isDead) return null;
    this.syncSession();
    return this.session.save();
  }

  checkCoinOverlap(player, coin) {
    if (!coin.active || coin.isCollected || player.hidden || player.isDead || this.isLevelCompleted || this.transitioning) return false;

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
    if (!coin.active || coin.isCollected || player.hidden || player.isDead || this.isLevelCompleted || this.transitioning) return;
    if (!this.session.world.collect('coins', coin.worldId)) return;
    coin.isCollected = true;
    coin.disableBody(true, true);

    AudioManager.playCoin();

    this.collectedCoins += 1;

    // COMBO: koin beruntun <2 detik menaikkan multiplier x2..x4 (maks 4)
    this.comboMultiplier = this.comboTimer > 0 ? Math.min(COMBO_MAX, this.comboMultiplier + 1) : 1;
    this.comboTimer = COMBO_CHAIN_MS;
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
    if (!jamu.active || jamu.isCollected || player.hidden || player.isDead || this.isLevelCompleted || this.transitioning) return false;

    const pBody = player.body;
    const jLeft = jamu.x - 7;
    const jRight = jamu.x + 7;
    const jTop = jamu.y - 10;
    const jBottom = jamu.y + 10;

    return pBody.right >= jLeft && pBody.x <= jRight && pBody.bottom >= jTop && pBody.y <= jBottom;
  }

  collectJamu(player, jamu) {
    if (!jamu.active || jamu.isCollected || player.hidden || player.isDead || this.isLevelCompleted || this.transitioning) return;
    if (!this.session.world.collect('jamus', jamu.worldId)) return;
    jamu.isCollected = true;
    jamu.disableBody(true, true);

    AudioManager.playJamu();

    const awards=this.session.world.state.earnedJamus;
    const fresh=!awards.includes(jamu.worldId);
    if(fresh){awards.push(jamu.worldId);this.score+=50;}
    this.collectedJamus += 1;
    this.updateHUD();

    this.showFloatingText(jamu.x, jamu.y - 10, fresh?'JAMU +50':'JAMU', '#9cc98a');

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
    this.auraBarBg.setPosition(viewW / 2 - 66, 112);
    this.auraBarFill.setPosition(viewW / 2 - 64, 114);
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
    if (this.isLevelCompleted || player.isDead || this.transitioning) return;
    if(this.isPaused||this.quest&&!this.quest.permitGoal())return;
    this.soundscape.dispose();this.atmosphere.finish();
    this.fieldHUD?.finish();
    this.pack?.finish();this.hunt.finish();this.quest?.finish();
    this.isLevelCompleted = true;
    this.interaction.clear();
    this.touchControls?.visible(false);
    this.exploration?.finish();

    // RATING BINTANG: hitung persentase koin & jumlah kematian pada level ini,
    // lalu simpan rating terbaik melalui SaveManager
    const rating = calculateLevelRating(
      this.collectedCoins,
      this.totalCoins,
      this.deathCount
    );
    this.syncSession();
    const ratingSave = this.session.allowsRewards
      ? SaveManager.saveLevelRating(this.currentLevel, { ...rating, score: this.score })
      : { record: null, isNewBest: false };
    this.achieved=finishChapter(this.session);
    this.session.complete(DifficultyManager.settings.lives);
    if (this.session.allowsRewards) {
      const earned = (this.collectedCoins || 0) * 2 + GOAL_COIN_BONUS + (this.quest?.memory.village.orders.includes(this.currentLevel)?20:0);
      this.chapterCoins=earned;
      SkinManager.addCoins(earned);
      this.showFloatingText(this.player.x, this.player.y - 50, `+${earned} KOIN DOMPET`, '#ffd76a');
    }

    AudioManager.playGoal();

    this.player.setVelocity(0, 0);
    this.physics.pause();
    if(!prefs.reduced)this.cameras.main.flash(350, 255, 255, 255);

    const cam = this.cameras.main;
    const centerX = cam.width / 2;
    const centerY = cam.height / 2;

    this.add.rectangle(centerX,centerY,960,540,0x040d17,.64).setScrollFactor(0).setDepth(149);
    this.add.rectangle(centerX, centerY, 660, 334, 0x0b1924, 0.99)
      .setStrokeStyle(1, 0xb39b62)
      .setScrollFactor(0)
      .setDepth(150);

    const isFinalLevel = this.currentLevel >= 3;
    if(this.achieved?.length){
      const name=medals.find(row=>row[0]===this.achieved[0])[1];
      this.add.text(centerX,82,'LENCANA BARU    /    '+name+(this.achieved.length>1?'   +'+(this.achieved.length-1):''),{
        fontSize:'17px',fontFamily:'Georgia,serif',color:'#97f0cb',backgroundColor:'#09212a',padding:{x:14,y:7}
      }).setOrigin(.5).setScrollFactor(0).setDepth(160);
    }
    const title = isFinalLevel ? 'Perjalanan tuntas' : 'Bab '+this.currentLevel+' selesai';
    const message = this.quest ? [
      '', 'Naya selamat. Minta Laras memutar rekaman asli di hutan.',
      'Temui Mbah Sari di candi. Di gerbang, '+(this.quest.memory.choice==='proof'?'putar kaset untuk Naya.':'nyalakan lampu teras untuk Naya.'),
      'Lonceng desa berbunyi lagi. Siapa saja yang berhasil pulang?'
    ][this.currentLevel] : this.exploration
      ? ('Catatan '+this.session.world.state.pages.length+'/3   •   Area '+this.session.world.state.zones.length+'/6   •   Jembatan '+(this.session.world.state.bridgeOpen?'terbuka':'belum dibuka'))
      : isFinalLevel
      ? 'Kamu berhasil menembus seluruh misteri dan tiba di Posko Utama KKN.'
      : `Kamu berhasil melintasi area ${this.levelConfig.title}.`;

    this.add.text(centerX, centerY - 126, title, {
      fontSize: '27px',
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

    const chapterMessage=this.add.text(centerX, centerY - 2, message, {
      fontSize: '17px',
      color: '#f7eacc',
      fontFamily: 'Arial,sans-serif'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(151);

    chapterMessage.setScale(Math.min(1,625/chapterMessage.width));
    this.add.text(
      centerX,
      centerY + 28,
      `SKOR ${this.score}   •   KOIN ${rating.collectedCoins}/${rating.totalCoins} (${rating.coinPercent}%)   •   KALAH ${rating.deaths}${this.chapterCoins?'   •   DOMPET +'+this.chapterCoins:''}`,
      {
        fontSize: '12px',
        color: '#b9c4d4',
        fontFamily: 'monospace'
      }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(151);

    if(this.pack){
      const v=this.pack.state;
      const line='Waras '+Math.floor(v.sanity)+'    •    Kutukan '+Math.floor(v.curse)+(this.quest?'    •    Pesanan warga '+this.quest.memory.village.orders.length+'/3    •    Titipan regu '+v.helped.length+'/3':'');
      this.add.text(centerX,centerY+46,line,{fontFamily:'Georgia,serif',fontSize:'12px',color:'#a0dcc2'})
        .setOrigin(.5).setScrollFactor(0).setDepth(151);
    }
    const nextPromptText = this.touchControls.enabled?'Pilih tombol di bawah untuk melanjutkan.':this.session.mode === GAME_MODES.EDITOR
      ? '[SPASI / ENTER] Kembali ke editor • [R] Uji ulang'
      : isFinalLevel
      ? 'Enter   Lihat penutup     •     R   Ulangi bab'
      : 'Enter   Lanjutkan     •     R   Ulangi bab';

    const promptText = this.add.text(centerX, centerY + 72, nextPromptText, {
      fontSize: '14px',
      color: '#bcd6d5',
      fontFamily: 'Georgia, serif'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(151);

    this.tweens.add({
      targets: promptText,
      alpha: { from: 0.85, to: 1 },
      duration: 600,
      yoyo: true,
      repeat: -1
    });

    // Tombol Ulangi Level (kiri)
    const replayBtn = this.add.container(centerX - 145, centerY + 119).setScrollFactor(0).setDepth(152);
    const replayBg = this.add.rectangle(0, 0, 150, 46, 0x14161c, 1).setStrokeStyle(1, 0x4a4436);
    const replayText = this.add.text(0, 0, 'Ulangi bab', {
      fontSize: '12px',
      color: '#d8d0ba',
      fontStyle: 'bold',
      fontFamily: 'Georgia, serif'
    }).setOrigin(0.5);
    replayBtn.add([replayBg, replayText]);
    replayBtn.setSize(150, 46);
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
    const btnLabel = this.session.mode === GAME_MODES.EDITOR ? 'KEMBALI KE EDITOR' : isFinalLevel ? 'Lihat penutup   →' : 'Bab '+(this.currentLevel+1)+'    ·    '+(this.currentLevel===1?'Hutan':'Candi')+'   →';
    const nextBtn = this.add.container(centerX + 65, centerY + 119).setScrollFactor(0).setDepth(152);
    const nextBg = this.add.rectangle(0, 0, 240, 46, 0xffce80, 1).setStrokeStyle(1, 0xb39b62);
    const nextText = this.add.text(0, 0, btnLabel, {
      fontSize: '17px',
      color: '#17232b',
      fontStyle: 'bold',
      fontFamily: 'Georgia, serif'
    }).setOrigin(0.5);

    nextBtn.add([nextBg, nextText]);
    nextBtn.setSize(240, 46);
    nextBtn.setInteractive({ useHandCursor: true });

    nextBtn.on('pointerover', () => {
      nextBg.setFillStyle(0xffdf9e, 1);
      nextText.setColor('#101922');
    });

    nextBtn.on('pointerout', () => {
      nextBg.setFillStyle(0xffce80, 1);
      nextText.setColor('#17232b');
    });

    nextBtn.on('pointerdown', () => {
      AudioManager.playButtonClick();
      if (this.session.mode === GAME_MODES.EDITOR) {
        this.goToEditor();
      } else if (isFinalLevel) {
        this.goToEndingStory();
      } else {
        this.switchLevel(this.currentLevel + 1, this.score);
      }
    });
  }

  goToEditor() {
    if (this.transitioning) return;
    this.transitioning = true;
    this.scene.start('LevelEditorScene', { level: this.currentLevel });
  }

  goToEndingStory() {
    if (this.transitioning) return;
    this.transitioning = true;
    this.cameras.main.fade(350, 0, 0, 0);
    this.time.delayedCall(380, () => {
      this.scene.start('EndingScene', {
        score: this.score,
        story: this.session.world.snapshot().story,
        helped:[...(this.session.world.state.story.file.end?this.session.world.state.story.file.returned:this.session.world.state.survival.helped)],
        coins: this.collectedCoins,
        jamus: this.collectedJamus,
        variant:this.session.variant,achieved:this.achieved,
        mode: this.session.mode,
        slot: this.session.slot
      });
    });
  }

  switchLevel(targetLevel, customScore = null) {
    if (this.transitioning) return;
    this.transitioning = true;
    this.physics.pause();
    this.player.setVelocity(0, 0);
    const nextScore = customScore !== null ? customScore : this.score;
    const nextData = this.session.nextData(targetLevel, nextScore);
    this.cameras.main.fade(300, 0, 0, 0);
    this.time.delayedCall(320, () => {
      this.scene.restart(nextData);
    });
  }

  resetLevelProgress(resetDeaths = true) {
    if (this.isLevelCompleted || this.transitioning) return;
    this.syncSession();
    this.session.world.reset(DifficultyManager.settings.lives, !resetDeaths);
    this.interaction?.reset();
    this.touchControls?.clear();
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
        if (f.tween) { f.tween.stop(); f.tween = null; }
        f.halo.setScale(1).setAlpha(1);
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
    this.exploration?.reset();
    this.hunt?.reset();this.pack?.restore();this.quest?.assisted.clear();this.quest?.transmissions.clear();this.quest?.refresh();
    this.updateHUD();
    this.saveProgress();
  }

  handlePlayerHitGhost(player, ghost) {
    if (this.player.isDead || this.player.hidden || this.player.controller.dodge>0 || this.isLevelCompleted || this.transitioning || !ghost.active) return;

    // AURA TOLAK BALA: pemain kebal & hantu disapu — hadiah skor +50
    if (this.isAuraActive()) {
      if (!this.session.world.collect('ghosts', ghost.worldId)) return;
      ghost.setActive(false).setVisible(false);
      if (ghost.body) ghost.body.enable = false;
      AudioManager.playGoal(); // fanfare pendek sebagai SFX disapu (sementara)
      const earned=this.session.world.state.earnedGhosts;
      const first=!earned.includes(ghost.worldId);
      if(first){earned.push(ghost.worldId);this.score+=50;}
      this.showFloatingText(ghost.x,ghost.y-10,first?'HANTU SIRNA +50':'HANTU SIRNA','#bfe8b0');
      this.hunt.signs[ghost.worldId]?.setVisible(false);
      this.updateHUD();
      return;
    }

    if(!this.hunt.canHarm(ghost)||player.invulnerable)return;
    if(this.pack?.onHit())return;
    // COMBO PECAH: kena hantu memutus rantai multiplier
    if (this.comboMultiplier > 1) {
      this.comboMultiplier = 1;
      this.comboTimer = 0;
      if (this.comboText) this.comboText.setVisible(false);
    }

    // Sistem 3 nyawa: hit hanya berlaku bila pemain tidak sedang kebal
    const damageAccepted = this.player.takeHit(null, ghost.x);
    if (!damageAccepted) return;
    this.session.bus.emit('player:hit',{id:ghost.worldId});
    this.hunt.protect();

    this.playerLives -= 1;
    this.updateHearts();

    if(!prefs.steady)this.cameras.main.shake(250, 0.015);
    if(!prefs.reduced)this.cameras.main.flash(200, 180, 20, 20);

    if (this.playerLives > 0) {
      this.showFloatingText(this.player.x, this.player.y - 30, `NYAWA -1  (SISA ${this.playerLives})`, '#ef4444');
      this.saveProgress();
    } else {
      // Finish the hit animation before returning to safety.
      this.deathCount += 1;
      this.updateHUD();
      this.player.isDead = true;
      this.showFloatingText(this.player.x, this.player.y - 30, 'NYAWA HABIS', '#ef4444');
      this.cameras.main.fade(280, 0, 0, 0);
      this.time.delayedCall(300, () => {
        this.recoverAtFlag();
        this.cameras.main.fadeIn(280, 0, 0, 0);
      });
    }
  }

  recoverAtFlag(){
    if(!this.quest||this.session.variant==='plus'||DifficultyManager.current==='hard'){
      this.resetLevelProgress(false);return;
    }
    // Reuse the last flag. Do not reset solved puzzles, orders or unique pickups.
    this.playerLives=DifficultyManager.settings.lives;
    const rp=this.getRespawnPoint();
    this.interaction.reset();this.touchControls.clear();
    this.player.respawn(rp.x,rp.y);
    this.cameras.main.centerOn(rp.x,this.levelHeight/2);
    this.hunt.protect(2400);this.comboMultiplier=1;this.comboTimer=0;
    this.updateHearts();this.updateHUD();this.quest.refresh();this.saveProgress();
    this.exploration.notify(this.lastCheckpoint?'Kembali ke bendera. Bekal dan progresmu aman.':'Coba lagi dari awal jalan. Progresmu aman.');
  }

  handlePlayerFall() {
    // Jatuh ke jurang: +1 kematian, -1 nyawa. Masih ada nyawa → respawn di checkpoint;
    // nyawa habis → pulihkan sesuai tingkat kesulitan.
    if (this.player.isDead || this.isLevelCompleted) return;

    this.pack?.onFall();
    this.deathCount += 1;
    this.playerLives -= 1;
    this.updateHearts();
    this.updateHUD();
    this.player.die(() => {
      this.cameras.main.fade(280, 0, 0, 0);
      this.time.delayedCall(300, () => {
        if (this.playerLives > 0) {
          const rp = this.getRespawnPoint();
          this.player.respawn(rp.x, rp.y);
          this.hunt.protect();
          this.showFloatingText(rp.x, rp.y - 40, `SISA NYAWA ${this.playerLives}`, '#e3c87f');
          this.saveProgress();
        } else {
          this.recoverAtFlag();
        }
        this.cameras.main.fadeIn(280, 0, 0, 0);
      });
    });
  }

  setupCamera() {
    const cam = this.cameras.main;
    cam.setBounds(0,0,this.levelWidth,this.levelHeight);
    cam.setRoundPixels(true);
    cam.centerOn(this.player.x,this.levelHeight/2);
    cam.startFollow(this.player,true,.11,1);
    cam.setDeadzone(42,0);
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
        .setPosition(viewW / 2 + 94, 181)
        .setText(`COMBO x${this.comboMultiplier}`)
        .setVisible(true)
        .setAlpha(0.55 + 0.45 * (this.comboTimer / COMBO_CHAIN_MS));
    } else {
      this.comboText.setVisible(false);
    }
  }

  updateHearts(){this.fieldHUD?.vitals();}
  updateHUD(){this.fieldHUD?.vitals();}

  openPauseMenu(confirmRestart=false) {
    if (this.isPaused || this.isLevelCompleted || this.transitioning || this.player.isDead) return;
    this.isPaused = true;
    this.touchControls?.visible(false);
    this.physics.pause();
    if (this.player) this.player.setVelocity(0, 0);
    this.tweens.pauseAll();
    AudioManager.pauseMusic(); // jeda BGM, posisi lagu tetap tersimpan
    this.scene.launch('PauseMenuScene', {returnScene:'GameScene',confirmRestart});
    this.scene.pause('GameScene');
  }

  /** Dipanggil oleh PauseMenuScene saat melanjutkan permainan */
  resumeGame() {
    if (!this.isPaused) return;
    this.isPaused = false;
    this.touchControls?.visible(true);
    this.physics.resume();
    this.tweens.resumeAll();
    // Lanjutkan BGM tepat dari posisi terakhir (bukan mengulang dari awal)
    AudioManager.resumeMusic();
  }

  openAudioSettings() {
    if (this.isPaused || this.isLevelCompleted || this.transitioning || this.player.isDead) return;
    this.isPaused = true;
    this.touchControls?.visible(false);
    this.physics.pause();
    this.tweens.pauseAll();
    this.scene.launch('AudioSettingsScene', { returnTo: 'GameScene' });
    this.scene.pause('GameScene');
  }
}
