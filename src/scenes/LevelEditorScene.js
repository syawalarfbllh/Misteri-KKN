// ============================================================
// FILE: src/scenes/LevelEditorScene.js
// LEVEL EDITOR — Edit background, tanah, pijakan, hantu, koin,
// jamu, spawn & posko LANGSUNG di dalam game (drag & drop).
// - Render native tajam: kanvas fullscreen mengikuti jendela (Scale.RESIZE)
// - Semua perubahan tersimpan OTOMATIS ke localStorage
//   dan langsung dipakai oleh GameScene saat dimainkan.
// - Export Kode: hasilkan file src/config/levels.js agar
//   perubahan menjadi permanen di source code.
// ============================================================
import Phaser from 'phaser';
import { EditorStore } from '../editor/editorStore.js';

const WORLD_W = 4860; // Dunia diperluas: 3 panel latar
const WORLD_H = 540;
const MIN_GROUND_W = 80;
const BG_PANEL_W = 1620;
const GROUND_THICKNESS = 220;

const AMBIENT_PRESETS = [
  { label: 'Senja', color: 0xfffcf5 },
  { label: 'Kabut', color: 0xd8e6f8 },
  { label: 'Maghrib', color: 0xffe6db }
];

const BACKDROPS = [
  { label: 'Desa', key: 'bg_level_1' },
  { label: 'Hutan', key: 'bg_level_2' },
  { label: 'Candi', key: 'bg_level_3' }
];

export default class LevelEditorScene extends Phaser.Scene {
  constructor() {
    super('LevelEditorScene');
  }

  init(data) {
    this.levelNum = Phaser.Math.Clamp(Number(data.level) || 1, 1, 3);
  }

  create() {
    // Kanvas fullscreen mengikuti jendela (Scale.RESIZE) — render native & tajam
    const W = this.scale.width;
    const H = this.scale.height;

    this.cameras.main.setBackgroundColor('#0b1220');
    this.input.mouse.disableContextMenu();
    this.snap = true;
    this.selected = null;
    this.isPanning = false;

    // ============ DUNIA ============
    this.cfg = EditorStore.getLevel(this.levelNum);

    this.bgA = this.add.image(0, 0, this.cfg.bgKey).setOrigin(0, 0)
      .setDisplaySize(BG_PANEL_W, WORLD_H).setDepth(0);
    this.bgB = this.add.image(BG_PANEL_W, 0, this.cfg.bgKey).setOrigin(0, 0)
      .setDisplaySize(BG_PANEL_W, WORLD_H).setFlipX(true).setDepth(0);
    // Panel ketiga (tanpa flip) — sesuai dunia gameplay 4860px
    this.bgC = this.add.image(BG_PANEL_W * 2, 0, this.cfg.bgKey).setOrigin(0, 0)
      .setDisplaySize(BG_PANEL_W, WORLD_H).setDepth(0);
    this.applyAmbient();

    this.gridGfx = this.add.graphics().setDepth(1);
    this.drawGrid();

    this.worldLayer = this.add.container(0, 0).setDepth(2);
    this.groundRects = [];
    this.groundHandleMap = new Map(); // ref tanah -> {left, right, label}
    this.rebuildWorld();

    // ============ KAMERA ============
    const cam = this.cameras.main;
    cam.setRoundPixels(true); // teks & tepi tetap tajam saat kamera bergeser
    const fitZoom = Phaser.Math.Clamp(H / 760, 0.85, 1.5);
    cam.setZoom(fitZoom);
    cam.centerOn(this.cfg.spawnPoint.x + 300, 200);

    // ============ INPUT DASAR ============
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    this.keyOne = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE);
    this.keyTwo = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO);
    this.keyThree = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE);

    // Pintasan papan ketuntas editor (huruf ditampilkan pada label tombol)
    this.bindKey('G', () => this.addItem('ground'));
    this.bindKey('P', () => this.addItem('platform'));
    this.bindKey('H', () => this.addItem('ghost'));
    this.bindKey('K', () => this.addItem('coin'));
    this.bindKey('J', () => this.addItem('jamu'));
    this.bindKey('C', () => this.addItem('checkpoint'));
    this.bindKey('N', () => this.toggleSnap());
    this.bindKey('E', () => this.openExportCodeModal());
    this.bindKey('I', () => this.openImportJSONModal());
    this.bindKey('L', () => this.resetLevel());
    this.bindKey('U', () => this.resetAll());
    this.bindKey('T', () => this.testPlay());
    this.bindKey('DELETE', () => this.deleteSelected());
    this.bindKey('ESC', () => this.goMenu());

    // Saat jendela browser diubah ukurannya, muat ulang editor agar tata letak menyesuaikan
    this._resizePending = false;
    this.handleViewportResize = () => {
      if (this._resizePending) return;
      this._resizePending = true;
      this.time.delayedCall(150, () => {
        this._resizePending = false;
        this.scene.restart({ level: this.levelNum });
      });
    };
    this.scale.on('resize', this.handleViewportResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleViewportResize, this);
    });

    // Pan (drag kanan/tengah)
    this.input.on('pointerdown', (pointer, over) => {
      if (pointer.rightButtonDown() || pointer.middleButtonDown()) {
        this.isPanning = true;
        this.panBase = { px: pointer.x, py: pointer.y, sx: cam.scrollX, sy: cam.scrollY };
        return;
      }
      let editable = (over || []).find(o => o.getData && o.getData('kind'));
      // Klik pill resize = pilih tanah induknya agar panel properti relevan
      if (editable && String(editable.getData('kind')).startsWith('groundHandle')) {
        const gRef = editable.getData('ref');
        editable = this.groundRects.find(r => r.getData('ref') === gRef) || editable;
      }
      this.select(editable || null);
    });

    this.input.on('pointermove', (pointer, over) => {
      if (this.isPanning && pointer.isDown) {
        cam.scrollX = this.panBase.sx - (pointer.x - this.panBase.px) / cam.zoom;
        cam.scrollY = this.panBase.sy - (pointer.y - this.panBase.py) / cam.zoom;
      }
      this.updateHoverInfo(pointer, over);
    });

    this.input.on('pointerup', () => { this.isPanning = false; });

    // Zoom (scroll roda) memusat ke kursor
    this.input.on('wheel', (pointer, over, dx, dy) => {
      const worldBefore = cam.getWorldPoint(pointer.x, pointer.y);
      const factor = dy > 0 ? 0.9 : 1.1;
      cam.setZoom(Phaser.Math.Clamp(cam.zoom * factor, 0.4, 3));
      const worldAfter = cam.getWorldPoint(pointer.x, pointer.y);
      cam.scrollX += worldBefore.x - worldAfter.x;
      cam.scrollY += worldBefore.y - worldAfter.y;
    });

    // ============ DRAG OBJEK ============
    this.input.on('dragstart', (pointer, obj) => {
      const kind = obj.getData('kind');
      const base = { wx: pointer.worldX, wy: pointer.worldY };
      if (kind === 'ground') {
        // Drag badan tanah HANYA memindahkan — panjang diatur pill tepi saja
        const g = obj.getData('ref');
        base.g = { start: g.start, end: g.end, y: g.y };
      } else {
        base.ox = obj.x;
        base.oy = obj.y;
      }
      obj.setData('dragBase', base);
    });

    this.input.on('drag', (pointer, obj) => {
      const kind = obj.getData('kind');
      const base = obj.getData('dragBase');
      if (!base) return;
      let dx = pointer.worldX - base.wx;
      let dy = pointer.worldY - base.wy;
      if (this.snap) {
        dx = Math.round(dx / 10) * 10;
        dy = Math.round(dy / 10) * 10;
      }

      if (kind === 'ground') {
        // Pindahkan seluruh segmen (posisi & tinggi), panjang tetap
        const g = obj.getData('ref');
        let s = base.g.start + dx;
        let e = base.g.end + dx;
        if (s < 0) { e -= s; s = 0; }
        if (e > WORLD_W) { s -= (e - WORLD_W); e = WORLD_W; }
        g.start = Math.max(0, s);
        g.end = Math.max(g.start + MIN_GROUND_W, e);
        g.y = Phaser.Math.Clamp(base.g.y + dy, 220, 520);
        this.updateGroundRect(obj, g);
        this.positionGroundHandles(g);
      } else if (kind === 'groundHandleLeft' || kind === 'groundHandleRight') {
        // Kotak kuning di tepi tanah: tarik untuk memperkecil/memperbesar segmen
        const g = obj.getData('ref');
        const nx = Math.round(pointer.worldX / 10) * 10;
        if (kind === 'groundHandleLeft') {
          g.start = Phaser.Math.Clamp(nx, 0, g.end - MIN_GROUND_W);
        } else {
          g.end = Phaser.Math.Clamp(nx, g.start + MIN_GROUND_W, WORLD_W);
        }
        const rect = this.groundRects.find(r => r.getData('ref') === g);
        if (rect) this.updateGroundRect(rect, g);
        this.positionGroundHandles(g);
      } else if (kind === 'platform') {
        const p = obj.getData('ref');
        p.x = Phaser.Math.Clamp(base.ox + dx, 40, WORLD_W - 40);
        p.y = Phaser.Math.Clamp(base.oy + dy, 80, 520);
        obj.setPosition(p.x, p.y);
      } else if (kind === 'ghost') {
        const gh = obj.getData('ref');
        gh.x = Phaser.Math.Clamp(base.ox + dx, 30, WORLD_W - 30);
        gh.y = Phaser.Math.Clamp(base.oy + dy, 120, 480);
        obj.setPosition(gh.x, gh.y);
        this.drawPatrolPreview(gh);
      } else if (kind === 'coin' || kind === 'jamu') {
        const it = obj.getData('ref');
        it.x = Phaser.Math.Clamp(base.ox + dx, 20, WORLD_W - 20);
        it.y = Phaser.Math.Clamp(base.oy + dy, 60, 520);
        obj.setPosition(it.x, it.y);
      } else if (kind === 'spawn') {
        this.cfg.spawnPoint.x = Phaser.Math.Clamp(base.ox + dx, 30, WORLD_W - 30);
        this.cfg.spawnPoint.y = Phaser.Math.Clamp(base.oy + dy, 100, 520);
        obj.setPosition(this.cfg.spawnPoint.x, this.cfg.spawnPoint.y);
      } else if (kind === 'checkpoint') {
        const cp = obj.getData('ref');
        cp.x = Phaser.Math.Clamp(base.ox + dx, 20, WORLD_W - 20);
        cp.y = Phaser.Math.Clamp(base.oy + dy, 220, 520);
        obj.setPosition(cp.x, cp.y);
      } else if (kind === 'goal') {
        this.cfg.goalX = Phaser.Math.Clamp(base.ox + dx, 60, WORLD_W - 60);
        this.cfg.goalY = Phaser.Math.Clamp(base.oy + dy, 200, 520);
        obj.setPosition(this.cfg.goalX, this.cfg.goalY);
      }
    });

    this.input.on('dragend', (pointer, obj) => {
      const kind = obj.getData('kind');
      if (kind === 'ground' || kind === 'groundHandleLeft' || kind === 'groundHandleRight') {
        this.syncChasms();
      }
      this.persist();
      this.updateCounts();
      this.rebuildPropsPanel();
      const gh = this.getSelectedRef('ghost');
      this.drawPatrolPreview(gh);
    });

    // ============ UI ============
    this.buildUI();

    // Bar info hover di atas layar: menjelaskan objek yang disentuh
    // beserta cara mengeditnya (menjawab "klik apa, edit yang mana")
    this.hoverInfoText = this.add.text(this.scale.width / 2, 12, '', {
      fontSize: '13px',
      color: '#e2e8f0',
      backgroundColor: 'rgba(9, 13, 22, 0.88)',
      padding: { x: 10, y: 4 }
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(104).setVisible(false);

    this.setSaveStatus('Siap — semua perubahan tersimpan otomatis');
    this.updateCounts();
  }

  // ==================================================
  // UTILITAS KONFIGURASI
  // ==================================================
  syncChasms() {
    this.cfg.chasms = EditorStore.deriveChasms(this.cfg.grounds, this.levelNum);
    if (this.chasmGfx) this.redrawChasmOverlay();
  }

  persist() {
    EditorStore.saveLevel(this.levelNum, {
      bgKey: this.cfg.bgKey,
      ambientColor: this.cfg.ambientColor,
      groundY: this.cfg.groundY,
      spawnPoint: { ...this.cfg.spawnPoint },
      grounds: this.cfg.grounds.map(g => ({ ...g })),
      chasms: this.cfg.chasms.map(c => ({ ...c })),
      platforms: this.cfg.platforms.map(p => ({ ...p })),
      ghosts: this.cfg.ghosts.map(g => ({ ...g })),
      coins: this.cfg.coins.map(c => ({ ...c })),
      jamus: this.cfg.jamus.map(j => ({ ...j })),
      checkpoints: (this.cfg.checkpoints || []).map(cp => ({ ...cp })),
      goalX: this.cfg.goalX,
      goalY: this.cfg.goalY
    });
    this.setSaveStatus();
  }

  setSaveStatus(msg) {
    if (this.saveStatusText) {
      this.saveStatusText.setText(msg || (`✔ Tersimpan ${new Date().toLocaleTimeString('id-ID')}`));
    }
  }

  getSelectedRef(kind) {
    return (this.selected && this.selected.active && this.selected.getData('kind') === kind)
      ? this.selected.getData('ref')
      : null;
  }

  // ==================================================
  // GAMBAR DUNIA
  // ==================================================
  applyAmbient() {
    const tint = this.cfg.ambientColor || 0xffffff;
    this.bgA.setTint(tint);
    this.bgB.setTint(tint);
    if (this.bgC) this.bgC.setTint(tint);
  }

  drawGrid() {
    const g = this.gridGfx;
    g.clear();
    for (let x = 0; x <= WORLD_W; x += 100) {
      g.lineStyle(1, 0xffffff, x % 500 === 0 ? 0.12 : 0.06);
      g.lineBetween(x, -220, x, WORLD_H);
    }
    for (let y = -200; y <= WORLD_H; y += 100) {
      g.lineStyle(1, 0xffffff, 0.06);
      g.lineBetween(0, y, WORLD_W, y);
    }
  }

  redrawChasmOverlay() {
    const g = this.chasmGfx;
    if (!g) return;
    g.clear();
    (this.cfg.chasms || []).forEach(ch => {
      const top = Math.min(ch.leftY, ch.rightY);
      g.fillStyle(0xef4444, 0.10);
      g.fillRect(ch.left, top, ch.right - ch.left, GROUND_THICKNESS);
      g.lineStyle(1.5, 0xef4444, 0.55);
      g.lineBetween(ch.left, top, ch.left, top + GROUND_THICKNESS);
      g.lineBetween(ch.right, top, ch.right, top + GROUND_THICKNESS);
    });
  }

  updateGroundRect(rect, g) {
    const w = Math.max(MIN_GROUND_W, g.end - g.start);
    rect.setPosition(g.start + w / 2, g.y + GROUND_THICKNESS / 2);
    rect.setSize(w, GROUND_THICKNESS);
    rect.setInteractive(
      new Phaser.Geom.Rectangle(-w / 2, -GROUND_THICKNESS / 2, w, GROUND_THICKNESS),
      Phaser.Geom.Rectangle.Contains
    );
  }

  /** Daftarkan pintasan papan ketintas dengan guard anti-tabrakan */
  bindKey(keyName, cb) {
    this.input.keyboard.on(`keydown-${keyName}`, () => {
      if (this.isTypingInDomInput()) return;
      cb();
    });
  }

  toggleSnap() {
    this.snap = !this.snap;
    if (this.snapBtn) {
      this.snapBtn.label.setText(`SNAP (N): ${this.snap ? 'ON' : 'OFF'}`);
    }
    this.setSaveStatus(`Snap ${this.snap ? 'aktif' : 'nonaktif'}`);
  }

  /** True bila fokus sedang berada di textarea/input modal DOM */
  isTypingInDomInput() {
    const el = document.activeElement;
    return !!(el && (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT'));
  }

  /**
   * Pill kuning ↔ di kedua tepi SETIAP tanah — SELALU terlihat,
   * jadi jelas objek mana yang bisa ditarik untuk mengatur panjang.
   * Label "TANAH n (lebar px)" menandai segmen yang sedang diedit.
   */
  createGroundHandles(groundRef) {
    const handles = {};
    ['groundHandleLeft', 'groundHandleRight'].forEach(kind => {
      const h = this.add.rectangle(0, 0, 16, 52, 0xfacc15, 0.95)
        .setStrokeStyle(2, 0x92400e)
        .setDepth(5)
        .setInteractive({ draggable: true, useHandCursor: 'ew-resize' });
      h.setData('kind', kind);
      h.setData('ref', groundRef);
      this.input.setDraggable(h, true);
      this.worldLayer.add(h);
      handles[kind === 'groundHandleLeft' ? 'left' : 'right'] = h;
    });

    const label = this.add.text(groundRef.start, groundRef.y - 16, '', {
      fontSize: '12px', fontStyle: 'bold', color: '#e2e8f0',
      backgroundColor: 'rgba(9, 13, 22, 0.7)', padding: { x: 4, y: 1 }
    }).setOrigin(0, 1).setDepth(6);
    this.worldLayer.add(label);
    handles.label = label;

    this.groundHandleMap.set(groundRef, handles);
    this.positionGroundHandles(groundRef);
  }

  positionGroundHandles(g) {
    const h = this.groundHandleMap.get(g);
    if (!h) return;
    h.left.setPosition(g.start, g.y + 44);
    h.right.setPosition(g.end, g.y + 44);
    h.label.setText(`TANAH ${this.cfg.grounds.indexOf(g) + 1}  (${Math.round(g.end - g.start)}px)`);
    h.label.setPosition(g.start, g.y - 14);
  }

  destroyGroundHandles(ref) {
    if (ref) {
      const h = this.groundHandleMap.get(ref);
      if (h) {
        h.left.destroy(); h.right.destroy(); h.label.destroy();
        this.groundHandleMap.delete(ref);
      }
      return;
    }
    this.groundHandleMap.forEach(h => {
      h.left.destroy(); h.right.destroy(); h.label.destroy();
    });
    this.groundHandleMap.clear();
  }

  rebuildWorld() {
    this.select(null);
    this.destroyGroundHandles(); // pill & label tanah dihancurkan bersama layer
    this.worldLayer.removeAll(true);
    this.groundRects = [];

    // Overlay jurang (paling bawah dalam world layer)
    this.chasmGfx = this.add.graphics();
    this.worldLayer.add(this.chasmGfx);
    this.redrawChasmOverlay();

    // Tanah
    this.cfg.grounds.forEach(g => {
      const w = Math.max(MIN_GROUND_W, g.end - g.start);
      const rect = this.add.rectangle(
        g.start + w / 2, g.y + GROUND_THICKNESS / 2, w, GROUND_THICKNESS,
        0x256047, 0.30
      );
      rect.setStrokeStyle(2, 0x4ade80, 0.9);
      rect.setData('kind', 'ground');
      rect.setData('ref', g);
      rect.setInteractive(
        new Phaser.Geom.Rectangle(-w / 2, -GROUND_THICKNESS / 2, w, GROUND_THICKNESS),
        Phaser.Geom.Rectangle.Contains
      );
      this.input.setDraggable(rect, true);
      this.worldLayer.add(rect);
      this.groundRects.push(rect);
      // Pill resize + label untuk tanah ini (selalu terlihat)
      this.createGroundHandles(g);
    });

    // Pijakan
    this.cfg.platforms.forEach(p => {
      const img = this.add.image(p.x, p.y, 'pijakan').setDisplaySize(p.w, p.h);
      img.setData('kind', 'platform');
      img.setData('ref', p);
      img.setInteractive({ draggable: true, useHandCursor: true });
      this.worldLayer.add(img);
    });

    // Garis preview patroli hantu (di bawah hantu)
    this.patrolGfx = this.add.graphics();
    this.worldLayer.add(this.patrolGfx);

    // Hantu
    this.cfg.ghosts.forEach(gh => {
      const img = this.add.image(gh.x, gh.y, 'ghost').setScale(0.056);
      img.setData('kind', 'ghost');
      img.setData('ref', gh);
      img.setInteractive({ draggable: true, useHandCursor: true });
      this.worldLayer.add(img);
    });

    // Koin
    this.cfg.coins.forEach(c => {
      const img = this.add.image(c.x, c.y, 'coin').setDisplaySize(20, 18);
      img.setData('kind', 'coin');
      img.setData('ref', c);
      img.setInteractive({ draggable: true, useHandCursor: true });
      this.worldLayer.add(img);
    });

    // Jamu
    this.cfg.jamus.forEach(j => {
      const img = this.add.image(j.x, j.y, 'jamu').setDisplaySize(22, 30);
      img.setData('kind', 'jamu');
      img.setData('ref', j);
      img.setInteractive({ draggable: true, useHandCursor: true });
      this.worldLayer.add(img);
    });

    // Checkpoint (tiang kayu + kain emas) — dipilih & digeser sebagai satu bendera
    (this.cfg.checkpoints || []).forEach(cp => {
      const flagContainer = this.add.container(cp.x, cp.y);
      const pole = this.add.rectangle(0, -28, 4, 56, 0x8a6d3b);
      const flagShape = this.add.polygon(2, -52, [0, 0, 30, 7, 0, 14], 0xe3c87f);
      flagContainer.add([pole, flagShape]);
      flagContainer.setData('kind', 'checkpoint');
      flagContainer.setData('ref', cp);
      flagContainer.setSize(40, 80);
      flagContainer.setInteractive(
        new Phaser.Geom.Rectangle(-20, -80, 40, 80),
        Phaser.Geom.Rectangle.Contains
      );
      this.input.setDraggable(flagContainer, true);
      this.worldLayer.add(flagContainer);
    });

    // Spawn pemain
    const sp = this.add.image(this.cfg.spawnPoint.x, this.cfg.spawnPoint.y, 'player').setScale(0.073);
    sp.setData('kind', 'spawn');
    sp.setInteractive({ draggable: true, useHandCursor: true });
    this.worldLayer.add(sp);

    // Posko (goal)
    const goal = this.add.image(this.cfg.goalX, this.cfg.goalY, 'posko')
      .setOrigin(0.5, 1).setDisplaySize(170, 85);
    goal.setData('kind', 'goal');
    goal.setInteractive({ draggable: true, useHandCursor: true });
    this.worldLayer.add(goal);

    const gh = this.getSelectedRef('ghost');
    this.drawPatrolPreview(gh);
  }

  drawPatrolPreview(ghost) {
    if (!this.patrolGfx) return;
    this.patrolGfx.clear();
    if (!ghost) return;
    const startX = ghost.x - ghost.patrol / 2;
    const endX = ghost.x + ghost.patrol / 2;
    this.patrolGfx.lineStyle(2, 0xf472b6, 0.8);
    this.patrolGfx.lineBetween(startX, ghost.y, endX, ghost.y);
    this.patrolGfx.fillStyle(0xf472b6, 0.9);
    this.patrolGfx.fillCircle(startX, ghost.y, 5);
    this.patrolGfx.fillCircle(endX, ghost.y, 5);
  }

  // ==================================================
  // SELEKSI
  // ==================================================
  select(obj) {
    if (this.selected && this.selected.active) this.applyHighlight(this.selected, false);
    this.selected = obj;
    if (obj) this.applyHighlight(obj, true);

    this.rebuildPropsPanel();
    this.drawPatrolPreview(this.getSelectedRef('ghost'));
  }

  /**
   * Bar info atas: saat kursor menyentuh objek, jelaskan apa itu dan
   * bagaimana mengeditnya — menjawab kebingungan "klik apa, edit yang mana".
   */
  updateHoverInfo(pointer, over) {
    if (!this.hoverInfoText) return;
    const hit = (over || []).find(o => o.getData && o.getData('kind'));
    if (!hit || this.isPanning) {
      this.hoverInfoText.setVisible(false);
      return;
    }
    const kind = hit.getData('kind');
    const ref = hit.getData('ref');
    let msg = '';
    if (kind === 'ground') {
      const idx = this.cfg.grounds.indexOf(ref) + 1;
      msg = `TANAH ${idx} — tarik badan = pindah posisi/tinggi • tarik pill kuning di tepi = atur panjang`;
    } else if (kind === 'groundHandleLeft' || kind === 'groundHandleRight') {
      const idx = this.cfg.grounds.indexOf(ref) + 1;
      msg = `PILL RESIZE TANAH ${idx} — tarik ke kiri/kanan untuk memperkecil/memperbesar segmen`;
    } else if (kind === 'platform') {
      msg = 'PIJAKAN — drag = pindah • tombol LEBAR di panel kanan bawah = atur ukuran';
    } else if (kind === 'ghost') {
      msg = 'HANTU — drag = pindah • garis pink = jangkauan patroli • atur di panel kanan bawah';
    } else if (kind === 'coin') {
      msg = 'KOIN — drag untuk memindahkan posisi';
    } else if (kind === 'jamu') {
      msg = 'JAMU — drag untuk memindahkan posisi';
    } else if (kind === 'spawn') {
      msg = 'TITIK SPAWN — drag untuk mengatur posisi awal pemain';
    } else if (kind === 'checkpoint') {
      msg = 'CHECKPOINT — drag untuk memindahkan bendera titik aman';
    } else if (kind === 'goal') {
      msg = 'POSKO (FINISH) — drag untuk memindahkan tujuan akhir level';
    }
    if (msg) {
      this.hoverInfoText.setText(msg);
      this.hoverInfoText.setVisible(true);
    } else {
      this.hoverInfoText.setVisible(false);
    }
  }

  applyHighlight(obj, on) {
    const kind = obj.getData('kind');
    if (kind === 'ground') {
      obj.setStrokeStyle(on ? 4 : 2, on ? 0xfacc15 : 0x4ade80, on ? 1 : 0.9);
    } else if (kind === 'checkpoint') {
      // Kain bendera checkpoint memerah saat dipilih
      const shape = obj.list && obj.list[1];
      if (shape) shape.setFillStyle(on ? 0xfff3c4 : 0xe3c87f);
    } else if (on) {
      obj.setTint(0xffd54f);
    } else {
      obj.clearTint();
    }
  }

  deleteSelected() {
    const sel = this.selected;
    if (!sel || !sel.active) return;
    const kind = sel.getData('kind');
    if (kind === 'spawn') {
      this.setSaveStatus('⚠ Spawn tidak bisa dihapus — cukup digeser');
      return;
    }
    if (kind === 'goal') {
      this.setSaveStatus('⚠ Posko tidak bisa dihapus — cukup digeser');
      return;
    }
    const ref = sel.getData('ref');
    const arrMap = { ground: 'grounds', platform: 'platforms', ghost: 'ghosts', coin: 'coins', jamu: 'jamus', checkpoint: 'checkpoints' };
    const arr = this.cfg[arrMap[kind]] || [];
    const idx = arr.indexOf(ref);
    if (idx >= 0) arr.splice(idx, 1);
    if (kind === 'ground') {
      this.syncChasms();
      this.rebuildWorld();
    } else {
      sel.destroy();
      this.select(null);
    }
    this.persist();
    this.updateCounts();
    this.setSaveStatus('🗑 Objek dihapus');
  }

  /** Hitung objek termasuk checkpoint untuk bar status */
  updateCounts() {
    if (this.countsText) {
      this.countsText.setText(
        `${this.cfg.grounds.length} tanah • ${this.cfg.platforms.length} pijakan • ` +
        `${this.cfg.ghosts.length} hantu • ${this.cfg.coins.length} koin • ${this.cfg.jamus.length} jamu • ` +
        `${(this.cfg.checkpoints || []).length} checkpoint`
      );
    }
  }

  addItem(kind) {
    const cam = this.cameras.main;
    const c = cam.getWorldPoint(cam.width / 2, cam.height * 0.55);
    const rx = Math.round(c.x / 10) * 10;
    const ry = Math.round(c.y / 10) * 10;

    if (kind === 'ground') {
      const start = Phaser.Math.Clamp(rx - 150, 0, WORLD_W - 300);
      this.cfg.grounds.push({ start, end: start + 300, y: Phaser.Math.Clamp(ry, 220, 520) });
      this.syncChasms();
    } else if (kind === 'platform') {
      this.cfg.platforms.push({ x: rx, y: Phaser.Math.Clamp(ry, 80, 520), w: 100, h: 28 });
    } else if (kind === 'ghost') {
      this.cfg.ghosts.push({ x: rx, y: Phaser.Math.Clamp(ry, 120, 480), patrol: 140, speed: 50 });
    } else if (kind === 'coin') {
      this.cfg.coins.push({ x: rx, y: Phaser.Math.Clamp(ry, 60, 520) });
    } else if (kind === 'jamu') {
      this.cfg.jamus.push({ x: rx, y: Phaser.Math.Clamp(ry, 60, 520) });
    } else if (kind === 'checkpoint') {
      // Bendera checkpoint: y = permukaan tanah tempat tiang berdiri
      this.cfg.checkpoints = this.cfg.checkpoints || [];
      this.cfg.checkpoints.push({ x: rx, y: Phaser.Math.Clamp(ry, 220, 520) });
    }
    this.rebuildWorld();
    this.persist();
    this.updateCounts();
    this.setSaveStatus(`+ Objek ${kind} ditambahkan di tengah layar`);
  }

  // ==================================================
  // UI PANEL
  // ==================================================
  buildUI() {
    const W = this.scale.width;
    const H = this.scale.height;

    this.uiLayer = this.add.container(0, 0).setScrollFactor(0).setDepth(100);

    // ---- Bar Atas ----
    this.uiLayer.add(this.add.rectangle(W / 2, 22, W, 44, 0x090d16, 0.88).setStrokeStyle(1, 0x1e293b));
    this.levelTitleText = this.add.text(16, 12, `${this.cfg.title} — LEVEL EDITOR`, {
      fontSize: '20px', color: '#a78bfa', fontStyle: 'bold'
    });
    this.saveStatusText = this.add.text(W - 16, 16, '', {
      fontSize: '14px', color: '#4ade80'
    }).setOrigin(1, 0);
    this.uiLayer.add([this.levelTitleText, this.saveStatusText]);

    // ---- Level chips (kiri) — pintasan angka 1/2/3 ditampilkan di label ----
    [1, 2, 3].forEach((n, i) => {
      this.makeBtn(this.uiLayer, 84 + i * 124, 68, 110, 32, `LEVEL ${n} (${n})`,
        n === this.levelNum ? '#a78bfa' : '#64748b', () => this.switchLevel(n), 13);
    });

    // ---- Backdrop chips ----
    this.uiLayer.add(this.add.text(16, 100, 'BG:', { fontSize: '14px', color: '#94a3b8' }));
    BACKDROPS.forEach((b, i) => {
      this.makeBtn(this.uiLayer, 68 + i * 110, 108, 98, 30, b.label,
        this.cfg.bgKey === b.key ? '#38bdf8' : '#64748b', () => {
          this.cfg.bgKey = b.key;
          this.bgA.setTexture(b.key);
          this.bgB.setTexture(b.key);
          this.applyAmbient();
          this.persist();
          this.setSaveStatus(`🖼 Background diganti: ${b.label}`);
        }, 13);
    });

    // ---- Ambient chips ----
    this.uiLayer.add(this.add.text(16, 148, 'Nada:', { fontSize: '14px', color: '#94a3b8' }));
    AMBIENT_PRESETS.forEach((p, i) => {
      this.makeBtn(this.uiLayer, 76 + i * 122, 156, 110, 30, p.label,
        this.cfg.ambientColor === p.color ? '#f59e0b' : '#64748b', () => {
          this.cfg.ambientColor = p.color;
          this.applyAmbient();
          this.persist();
        }, 13);
    });

    // ---- Toolbar (kanan) ----
    this.makeBtn(this.uiLayer, W - 116, 68, 204, 38, 'UJI MAIN (T)', '#22c55e', () => this.testPlay(), 15);
    this.makeBtn(this.uiLayer, W - 116, 114, 204, 38, 'EXPORT KODE (E)', '#38bdf8', () => this.openExportCodeModal(), 15);
    this.makeBtn(this.uiLayer, W - 116, 160, 204, 38, 'IMPORT JSON (I)', '#38bdf8', () => this.openImportJSONModal(), 15);
    this.makeBtn(this.uiLayer, W - 336, 68, 204, 38, 'RESET LEVEL (L)', '#eab308', () => this.resetLevel(), 15);
    this.makeBtn(this.uiLayer, W - 336, 114, 204, 38, 'RESET SEMUA (U)', '#ef4444', () => this.resetAll(), 15);
    this.makeBtn(this.uiLayer, W - 336, 160, 204, 38, 'MENU (ESC)', '#94a3b8', () => this.goMenu(), 15);

    // ---- Hint ----
    this.uiLayer.add(this.add.text(16, 198,
      'G/P/H/K/J/C = tambah objek • 1/2/3 ganti level • E export • I import • L/U reset • Del hapus • Pill kuning tanah = atur panjang • Drag kanan = geser • Scroll = zoom',
      { fontSize: '13px', color: '#94a3b8' }));

    // ---- Counts ----
    this.countsText = this.add.text(W - 16, 198, '', {
      fontSize: '14px', color: '#94a3b8', fontFamily: 'monospace'
    }).setOrigin(1, 0);
    this.uiLayer.add(this.countsText);

    // ---- Tombol tambah objek (bawah kiri) ----
    const addY = H - 22;
    this.makeBtn(this.uiLayer, 88, addY, 140, 36, '+ TANAH (G)', '#4ade80', () => this.addItem('ground'), 14);
    this.makeBtn(this.uiLayer, 246, addY, 162, 36, '+ PIJAKAN (P)', '#38bdf8', () => this.addItem('platform'), 14);
    this.makeBtn(this.uiLayer, 426, addY, 140, 36, '+ HANTU (H)', '#ef4444', () => this.addItem('ghost'), 14);
    this.makeBtn(this.uiLayer, 584, addY, 130, 36, '+ KOIN (K)', '#eab308', () => this.addItem('coin'), 14);
    this.makeBtn(this.uiLayer, 732, addY, 130, 36, '+ JAMU (J)', '#f59e0b', () => this.addItem('jamu'), 14);
    this.makeBtn(this.uiLayer, 884, addY, 170, 36, '+ CHECKPOINT (C)', '#e3c87f', () => this.addItem('checkpoint'), 13);
    this.snapBtn = this.makeBtn(this.uiLayer, 1076, addY, 150, 36, `SNAP (N): ${this.snap ? 'ON' : 'OFF'}`, '#a78bfa',
      () => this.toggleSnap(), 13);

    // ---- Minimap (di atas tombol tambah) ----
    this.minimapGfx = this.add.graphics().setScrollFactor(0).setDepth(99);
    const mmW = W - 28;
    const mmY = H - 78;
    this.minimapHit = this.add.rectangle(14 + mmW / 2, mmY + 22, mmW, 44, 0x000000, 0.001)
      .setScrollFactor(0).setDepth(100).setInteractive({ useHandCursor: true });
    this.minimapHit.on('pointerdown', (pointer) => {
      const x0 = 14;
      const wx = (pointer.x - x0) / mmW * WORLD_W;
      const viewW = this.cameras.main.width / this.cameras.main.zoom;
      this.cameras.main.scrollX = Phaser.Math.Clamp(wx - viewW / 2, 0, Math.max(0, WORLD_W - viewW));
    });

    // ---- Panel properti ----
    this.propsPanel = null;
    this.rebuildPropsPanel();
  }

  makeBtn(parent, x, y, w, h, label, color, cb, fontSize = 13) {
    const container = this.add.container(x, y);
    const bg = this.add.rectangle(0, 0, w, h, 0x1e293b, 1).setStrokeStyle(1, 0x475569);
    const txt = this.add.text(0, 0, label, {
      fontSize: `${fontSize}px`, color: '#f8fafc', fontStyle: 'bold'
    }).setOrigin(0.5);
    container.add([bg, txt]);
    container.setSize(w, h);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerover', () => {
      bg.setFillStyle(0x334155, 1);
      bg.setStrokeStyle(1.5, Phaser.Display.Color.HexStringToColor(color).color);
      txt.setColor(color);
    });
    container.on('pointerout', () => {
      bg.setFillStyle(0x1e293b, 1);
      bg.setStrokeStyle(1, 0x475569);
      txt.setColor('#f8fafc');
    });
    container.on('pointerdown', cb);
    container.label = txt;
    parent.add(container);
    return container;
  }

  rebuildPropsPanel() {
    if (this.propsPanel) {
      this.propsPanel.removeAll(true);
      this.propsPanel.destroy();
    }
    const sel = this.selected;
    const kind = sel && sel.active ? sel.getData('kind') : null;
    const W = this.scale.width;
    const H = this.scale.height;

    // Tanpa seleksi: TIDAK ada panel besar — cukup hint kecil redup di
    // pojok kanan bawah agar tidak menutupi area kerja saat pengeditan.
    if (!kind) {
      this.propsPanel = this.add.container(W - 16, H - 96).setScrollFactor(0).setDepth(102);
      this.propsPanel.add(this.add.text(0, 0,
        'Klik objek di dunia untuk memilih & mengeditnya', {
        fontSize: '12px', color: '#64748b'
      }).setOrigin(1, 1));
      return;
    }

    const pw = 400;
    const ph = 250;
    const px = W - pw - 16;
    const py = H - ph - 92;

    this.propsPanel = this.add.container(px, py).setScrollFactor(0).setDepth(102);
    const bg = this.add.rectangle(pw / 2, ph / 2, pw, ph, 0x090d16, 0.92).setStrokeStyle(1, 0x334155);
    this.propsPanel.add(bg);

    const titles = {
      ground: '🟩 TANAH', platform: '🪵 PIJAKAN', ghost: '👻 HANTU',
      coin: '🪙 KOIN', jamu: '🍶 JAMU', spawn: '🚩 TITIK SPAWN', goal: '🏁 POSKO (FINISH)',
      checkpoint: '🚩 CHECKPOINT'
    };

    this.propsPanel.add(this.add.text(pw / 2, 22, titles[kind], {
      fontSize: '16px', color: '#fbbf24', fontStyle: 'bold'
    }).setOrigin(0.5));

    const addRowBtn = (x, y, w, label, color, cb) => {
      const c = this.add.container(x, y);
      const b = this.add.rectangle(0, 0, w, 30, 0x1e293b, 1).setStrokeStyle(1, 0x475569);
      const t = this.add.text(0, 0, label, { fontSize: '13px', color: '#f8fafc', fontStyle: 'bold' }).setOrigin(0.5);
      c.add([b, t]);
      c.setSize(w, 30);
      c.setInteractive({ useHandCursor: true });
      c.on('pointerover', () => { b.setStrokeStyle(1.5, Phaser.Display.Color.HexStringToColor(color).color); t.setColor(color); });
      c.on('pointerout', () => { b.setStrokeStyle(1, 0x475569); t.setColor('#f8fafc'); });
      c.on('pointerdown', cb);
      this.propsPanel.add(c);
      return c;
    };

    const ref = sel.getData('ref');

    if (kind === 'ground') {
      const gi = this.cfg.grounds.indexOf(ref) + 1;
      this.propsPanel.add(this.add.text(pw / 2, 52,
        `TANAH ${gi} • mulai: ${Math.round(ref.start)}  ujung: ${Math.round(ref.end)}  y: ${Math.round(ref.y)}  (${Math.round(ref.end - ref.start)}px)`, {
        fontSize: '12px', color: '#4ade80', fontFamily: 'monospace'
      }).setOrigin(0.5));
      // Pengaturan panjang presisi tanpa menebak pill
      addRowBtn(78, 92, 120, '◀ MULAI −10', '#4ade80', () => this.nudgeGroundEdge(ref, 'start', -10));
      addRowBtn(210, 92, 120, 'MULAI +10 ▶', '#4ade80', () => this.nudgeGroundEdge(ref, 'start', 10));
      addRowBtn(78, 126, 120, '◀ UJUNG −10', '#4ade80', () => this.nudgeGroundEdge(ref, 'end', -10));
      addRowBtn(210, 126, 120, 'UJUNG +10 ▶', '#4ade80', () => this.nudgeGroundEdge(ref, 'end', 10));
      // Tinggi permukaan & hapus
      addRowBtn(78, 160, 96, 'Y −10', '#4ade80', () => this.nudgeGroundY(ref, -10));
      addRowBtn(190, 160, 96, 'Y +10', '#4ade80', () => this.nudgeGroundY(ref, 10));
      addRowBtn(310, 160, 120, '🗑 HAPUS', '#ef4444', () => this.deleteSelected());
      this.propsPanel.add(this.add.text(pw / 2, 208,
        'Tarik badan = pindah • tarik pill kuning ↔ di tepi = atur panjang', {
        fontSize: '12px', color: '#94a3b8'
      }).setOrigin(0.5));
    } else if (kind === 'platform') {
      this.propsPanel.add(this.add.text(pw / 2, 52,
        `x: ${Math.round(ref.x)}  y: ${Math.round(ref.y)}  w: ${Math.round(ref.w)}`, {
        fontSize: '13px', color: '#38bdf8', fontFamily: 'monospace'
      }).setOrigin(0.5));
      addRowBtn(78, 96, 96, 'LEBAR −', '#38bdf8', () => this.nudgePlatformW(ref, -20));
      addRowBtn(190, 96, 96, 'LEBAR +', '#38bdf8', () => this.nudgePlatformW(ref, 20));
      addRowBtn(310, 96, 120, '🗑 HAPUS', '#ef4444', () => this.deleteSelected());
    } else if (kind === 'ghost') {
      this.propsPanel.add(this.add.text(pw / 2, 52,
        `patrol: ${Math.round(ref.patrol)}  speed: ${Math.round(ref.speed)}`, {
        fontSize: '13px', color: '#ef4444', fontFamily: 'monospace'
      }).setOrigin(0.5));
      addRowBtn(78, 92, 96, 'PATR −20', '#ef4444', () => this.nudgeGhost(ref, 'patrol', -20));
      addRowBtn(190, 92, 96, 'PATR +20', '#ef4444', () => this.nudgeGhost(ref, 'patrol', 20));
      addRowBtn(78, 130, 96, 'SPD −5', '#ef4444', () => this.nudgeGhost(ref, 'speed', -5));
      addRowBtn(190, 130, 96, 'SPD +5', '#ef4444', () => this.nudgeGhost(ref, 'speed', 5));
      addRowBtn(310, 130, 120, '🗑 HAPUS', '#ef4444', () => this.deleteSelected());
      this.propsPanel.add(this.add.text(pw / 2, 185,
        'Garis pink = jangkauan patroli', { fontSize: '12px', color: '#94a3b8' }).setOrigin(0.5));
    } else if (kind === 'coin' || kind === 'jamu') {
      this.propsPanel.add(this.add.text(pw / 2, 58,
        `x: ${Math.round(ref.x)}  y: ${Math.round(ref.y)}`, {
        fontSize: '13px', color: '#eab308', fontFamily: 'monospace'
      }).setOrigin(0.5));
      addRowBtn(pw / 2, 120, 150, '🗑 HAPUS OBJEK', '#ef4444', () => this.deleteSelected());
    } else if (kind === 'checkpoint') {
      this.propsPanel.add(this.add.text(pw / 2, 52,
        `x: ${Math.round(ref.x)}  y: ${Math.round(ref.y)}`, {
        fontSize: '13px', color: '#e3c87f', fontFamily: 'monospace'
      }).setOrigin(0.5));
      this.propsPanel.add(this.add.text(pw / 2, 86,
        'Pemain yang menyentuh bendera ini akan\nrespawn di sini saat nyawa masih ada.', {
        fontSize: '12px', color: '#94a3b8', align: 'center', lineSpacing: 5
      }).setOrigin(0.5));
      addRowBtn(pw / 2, 130, 150, '🗑 HAPUS OBJEK', '#ef4444', () => this.deleteSelected());
    } else {
      this.propsPanel.add(this.add.text(pw / 2, 90,
        kind === 'spawn' ? 'Drag untuk memindahkan\ntitik awal pemain.' : 'Drag untuk memindahkan\nlokasi Posko finish.', {
        fontSize: '13px', color: '#94a3b8', align: 'center', lineSpacing: 6
      }).setOrigin(0.5));
    }
  }

  nudgeGroundY(g, d) {
    g.y = Phaser.Math.Clamp(g.y + d, 220, 520);
    const rect = this.groundRects.find(r => r.getData('ref') === g);
    if (rect) this.updateGroundRect(rect, g);
    this.positionGroundHandles(g);
    this.syncChasms();
    this.persist();
    this.rebuildPropsPanel();
  }

  /** Geser tepi mulai/ujung tanah 10px — resize presisi lewat panel */
  nudgeGroundEdge(g, edge, d) {
    if (edge === 'start') {
      g.start = Phaser.Math.Clamp(g.start + d, 0, g.end - MIN_GROUND_W);
    } else {
      g.end = Phaser.Math.Clamp(g.end + d, g.start + MIN_GROUND_W, WORLD_W);
    }
    const rect = this.groundRects.find(r => r.getData('ref') === g);
    if (rect) this.updateGroundRect(rect, g);
    this.positionGroundHandles(g);
    this.syncChasms();
    this.persist();
    this.rebuildPropsPanel();
  }

  nudgePlatformW(p, d) {
    p.w = Phaser.Math.Clamp(p.w + d, 60, 220);
    const img = this.selected;
    if (img && img.active) img.setDisplaySize(p.w, p.h);
    this.persist();
    this.rebuildPropsPanel();
  }

  nudgeGhost(gh, prop, d) {
    gh[prop] = Phaser.Math.Clamp(gh[prop] + d, prop === 'patrol' ? 40 : 10, prop === 'patrol' ? 400 : 120);
    this.drawPatrolPreview(gh);
    this.persist();
    this.rebuildPropsPanel();
  }

  // ==================================================
  // MINIMAP
  // ==================================================
  drawMinimap() {
    const mm = this.minimapGfx;
    if (!mm) return;
    const W = this.scale.width;
    const H = this.scale.height;
    const x0 = 14;
    const y0 = H - 78;
    const w = W - 28;
    const h = 44;
    const sx = w / WORLD_W;
    const cam = this.cameras.main;

    mm.clear();
    mm.fillStyle(0x090d16, 0.85);
    mm.fillRect(x0, y0, w, h);
    mm.lineStyle(1, 0x334155, 1);
    mm.strokeRect(x0, y0, w, h);

    // Tanah
    this.cfg.grounds.forEach(g => {
      mm.fillStyle(0x4ade80, 0.9);
      mm.fillRect(x0 + g.start * sx, y0 + h - 12, Math.max(2, (g.end - g.start) * sx), 7);
    });

    // Jurang
    (this.cfg.chasms || []).forEach(ch => {
      mm.lineStyle(1.5, 0xef4444, 0.7);
      mm.lineBetween(x0 + ch.left * sx, y0 + h - 12, x0 + ch.left * sx, y0 + h - 3);
      mm.lineBetween(x0 + ch.right * sx, y0 + h - 12, x0 + ch.right * sx, y0 + h - 3);
    });

    // Pijakan
    this.cfg.platforms.forEach(p => {
      mm.fillStyle(0x38bdf8, 0.9);
      mm.fillRect(x0 + p.x * sx - 2.5, y0 + 14, 5, 4);
    });

    // Hantu
    this.cfg.ghosts.forEach(g => {
      mm.fillStyle(0xef4444, 1);
      mm.fillRect(x0 + g.x * sx - 2.5, y0 + 7, 5, 5);
    });

    // Koin & jamu
    this.cfg.coins.forEach(c => {
      mm.fillStyle(0xfde047, 1);
      mm.fillRect(x0 + c.x * sx - 1.5, y0 + 26, 3, 3);
    });
    this.cfg.jamus.forEach(j => {
      mm.fillStyle(0xfb923c, 1);
      mm.fillRect(x0 + j.x * sx - 2, y0 + 25, 4, 4);
    });

    // Spawn & goal
    mm.fillStyle(0x22d3ee, 1);
    mm.fillRect(x0 + this.cfg.spawnPoint.x * sx - 2, y0 + h - 24, 4, 12);
    mm.fillStyle(0xffffff, 1);
    mm.fillRect(x0 + this.cfg.goalX * sx - 2, y0 + h - 24, 4, 12);

    // Viewport kamera
    const viewW = cam.width / cam.zoom;
    const vx = x0 + cam.scrollX * sx;
    const vw = Math.max(6, viewW * sx);
    mm.lineStyle(2, 0xffffff, 0.8);
    mm.strokeRect(
      Phaser.Math.Clamp(vx, x0, x0 + w - vw),
      y0 + 2,
      vw,
      h - 4
    );
  }

  // ==================================================
  // NAVIGASI & AKSI
  // ==================================================
  switchLevel(n) {
    if (n === this.levelNum) return;
    this.levelNum = n;
    this.cfg = EditorStore.getLevel(n);
    this.bgA.setTexture(this.cfg.bgKey);
    this.bgB.setTexture(this.cfg.bgKey);
    this.applyAmbient();
    this.rebuildWorld();
    this.levelTitleText.setText(`${this.cfg.title} — LEVEL EDITOR`);
    const cam = this.cameras.main;
    cam.centerOn(this.cfg.spawnPoint.x + 300, 200);
    this.updateCounts();
    this.rebuildPropsPanel();
    this.setSaveStatus(`Berpindah ke ${this.cfg.title}`);
  }

  reloadFromStore() {
    this.cfg = EditorStore.getLevel(this.levelNum);
    this.bgA.setTexture(this.cfg.bgKey);
    this.bgB.setTexture(this.cfg.bgKey);
    this.applyAmbient();
    this.rebuildWorld();
    this.updateCounts();
    this.rebuildPropsPanel();
    this.setSaveStatus('Konfigurasi dimuat ulang');
  }

  testPlay() {
    this.persist();
    this.scene.start('GameScene', { level: this.levelNum, score: 0, mode: 'editor' });
  }

  goMenu() {
    this.scene.start('TitleScene');
  }

  resetLevel() {
    if (!window.confirm(`Reset LEVEL ${this.levelNum} ke konfigurasi asli kode?`)) return;
    EditorStore.resetLevel(this.levelNum);
    this.reloadFromStore();
  }

  resetAll() {
    if (!window.confirm('Reset SEMUA level ke konfigurasi asli kode?\nSemua hasil editing akan hilang!')) return;
    EditorStore.resetAll();
    this.reloadFromStore();
  }

  // ==================================================
  // MODAL DOM (Export Kode / Import JSON)
  // ==================================================
  openDomModal(title, content, { readOnly = true, onApply = null, applyLabel = null, filename = null } = {}) {
    const overlay = document.createElement('div');
    overlay.style.cssText =
      'position:fixed;inset:0;background:rgba(2,6,23,.88);z-index:9999;display:flex;align-items:center;justify-content:center;';
    const panel = document.createElement('div');
    panel.style.cssText =
      'width:min(860px,94vw);background:#0f172a;border:1px solid #334155;border-radius:12px;padding:18px;font-family:sans-serif;color:#e2e8f0;box-shadow:0 20px 60px rgba(0,0,0,.6);';
    const h = document.createElement('div');
    h.textContent = title;
    h.style.cssText = 'font-weight:700;margin-bottom:10px;color:#fbbf24;font-size:15px;';
    const ta = document.createElement('textarea');
    ta.value = content;
    ta.readOnly = readOnly;
    ta.spellcheck = false;
    ta.style.cssText =
      'width:100%;height:380px;background:#020617;color:#a5f3fc;border:1px solid #334155;border-radius:8px;padding:12px;font-family:monospace;font-size:13px;resize:vertical;outline:none;';
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;margin-top:12px;justify-content:flex-end;';
    const mkBtn = (label, cb, primary = false) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.style.cssText =
        `padding:9px 16px;border-radius:8px;border:1px solid ${primary ? '#22c55e' : '#475569'};` +
        `background:${primary ? '#16a34a' : '#1e293b'};color:#f8fafc;cursor:pointer;font-weight:600;font-size:13px;`;
      b.onmouseenter = () => { b.style.filter = 'brightness(1.15)'; };
      b.onmouseleave = () => { b.style.filter = 'none'; };
      b.onclick = cb;
      row.appendChild(b);
      return b;
    };
    const close = () => overlay.remove();

    mkBtn('📋 Copy', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ta.value);
      } else {
        ta.select();
        document.execCommand('copy');
      }
      h.textContent = '✔ Tersalin ke clipboard!';
      setTimeout(() => { h.textContent = title; }, 1500);
    });
    if (filename) {
      mkBtn('⬇ Download', () => {
        const blob = new Blob([ta.value], { type: 'text/javascript' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
        URL.revokeObjectURL(a.href);
      });
    }
    if (onApply) {
      mkBtn(applyLabel || 'Terapkan', () => {
        try {
          onApply(ta.value);
          close();
        } catch (e) {
          h.textContent = `❌ Error: ${e.message}`;
          h.style.color = '#f87171';
        }
      }, true);
    }
    mkBtn('✕ Tutup', close);

    panel.appendChild(h);
    panel.appendChild(ta);
    panel.appendChild(row);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
  }

  openExportCodeModal() {
    const code = EditorStore.generateLevelsCode();
    this.openDomModal(
      '💾 Kode src/config/levels.js — salin & tempel ke file tersebut agar permanen',
      code,
      { filename: 'levels.js' }
    );
  }

  openImportJSONModal() {
    const initial = JSON.stringify(EditorStore.getRawOverrides(), null, 2);
    this.openDomModal(
      '📥 Import JSON level { "1": {...}, "2": {...}, "3": {...} }',
      initial,
      {
        readOnly: false,
        applyLabel: '✔ IMPORT',
        onApply: (text) => {
          EditorStore.importJSON(text);
          this.reloadFromStore();
        }
      }
    );
  }

  // ==================================================
  // LOOP
  // ==================================================
  update() {
    const cam = this.cameras.main;

    // Pan keyboard (panah / WASD)
    const pan = 18 / cam.zoom;
    if (this.cursors.left.isDown || this.keyA.isDown) cam.scrollX -= pan;
    if (this.cursors.right.isDown || this.keyD.isDown) cam.scrollX += pan;
    if (this.cursors.up.isDown || this.keyW.isDown) cam.scrollY -= pan;
    if (this.cursors.down.isDown || this.keyS.isDown) cam.scrollY += pan;

    // Clamp kamera
    const viewW = cam.width / cam.zoom;
    const viewH = cam.height / cam.zoom;
    cam.scrollX = Phaser.Math.Clamp(cam.scrollX, 0, Math.max(0, WORLD_W - viewW));
    cam.scrollY = Phaser.Math.Clamp(cam.scrollY, -220, Math.max(-220, WORLD_H - viewH));

    this.drawMinimap();

    // Pintasan ganti level (guard: jangan trigger saat mengetik di modal)
    if (this.isTypingInDomInput()) return;
    if (Phaser.Input.Keyboard.JustDown(this.keyOne)) this.switchLevel(1);
    if (Phaser.Input.Keyboard.JustDown(this.keyTwo)) this.switchLevel(2);
    if (Phaser.Input.Keyboard.JustDown(this.keyThree)) this.switchLevel(3);
  }
}
