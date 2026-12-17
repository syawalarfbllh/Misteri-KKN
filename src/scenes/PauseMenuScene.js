// ============================================================
// FILE: src/scenes/PauseMenuScene.js
// Menu Jeda (pause) dalam permainan — gaya RPG klasik.
// Di-launch (overlay) di atas GameScene yang di-pause:
//   - LANJUTKAN  : kembali bermain
//   - PENGATURAN SUARA : modal audio (AudioSettingsScene)
//   - BANTUAN    : ringkasan kontrol & tujuan
//   - ULANGI LEVEL : restart level dari awal
//   - MENU UTAMA : kembali ke TitleScene
// Pintasan: ESC / P untuk lanjutkan.
// ============================================================
import Phaser from 'phaser';
import AudioManager from '../utils/AudioManager.js';
import DifficultyManager from '../utils/DifficultyManager.js';
import { GAME_MODES } from '../core/GameRules.js';

const C = {
  text: '#d8d0ba',
  dim: '#8a8574',
  gold: '#e3c87f',
  goldSoft: '#b39b62',
  danger: '#c96a5a'
};

export default class PauseMenuScene extends Phaser.Scene {
  constructor() {
    super('PauseMenuScene');
  }

  init(data) {
    this.returnScene = data.returnScene || 'GameScene';
    this.selectedIndex = 0;
  }

  create() {
    const { width, height } = this.scale;

    // Gelapkan layar permainan di belakang
    this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.78)
      .setInteractive().setDepth(0);

    // Panel utama (bingkai ganda tipis ala jendela dialog RPG)
    const pw = 400;
    const ph = 448;
    this.add.rectangle(width / 2, height / 2, pw + 14, ph + 14, 0x0b0d12, 0.97)
      .setStrokeStyle(1, 0x2a2d35).setDepth(1);
    this.add.rectangle(width / 2, height / 2, pw, ph, 0x10131a, 1)
      .setStrokeStyle(1, C.goldSoft).setDepth(1);

    this.add.text(width / 2, height / 2 - ph / 2 + 34, 'JEDA', {
      fontFamily: 'Georgia, serif',
      fontSize: '24px',
      color: C.gold,
      letterSpacing: 8
    }).setOrigin(0.5).setDepth(2);

    // Garis aksen kecil di bawah judul
    const rule = this.add.graphics().setDepth(2);
    rule.fillStyle(Phaser.Display.Color.HexStringToColor(C.goldSoft).color, 0.8);
    rule.fillRect(width / 2 - 60, height / 2 - ph / 2 + 54, 120, 1.5);

    // Daftar pilihan
    this.items = [
      { label: 'LANJUTKAN', hint: 'ESC', cb: () => this.resumeGame() },
      { label: 'PENGATURAN SUARA', hint: '', cb: () => this.openAudio() },
      { label: `TINGKAT: ${DifficultyManager.label}`, hint: '◀ ▶', cb: () => this.cycleDifficulty(), desc: DifficultyManager.settings.desc },
      { label: 'BANTUAN', hint: '', cb: () => this.openHelp() },
      { label: 'ULANGI LEVEL', hint: 'R', cb: () => this.restartLevel() },
      { label:'TAMPILAN & KONTROL',hint:'O',cb:()=>this.preferences() },
      { label: 'MENU UTAMA', hint: '', cb: () => this.goTitle(), danger: true }
    ];

    this.entries = this.items.map((item, i) => {
      const y = height / 2 - ph / 2 + 96 + i * 44;

      const marker = this.add.text(width / 2 - 122, y, '', {
        fontFamily: 'Georgia, serif', fontSize: '18px', color: C.gold
      }).setOrigin(0, 0.5).setDepth(2);

      const label = this.add.text(width / 2 - 96, y, item.label, {
        fontFamily: 'Georgia, serif',
        fontSize: '17px',
        letterSpacing: 1,
        color: item.danger ? C.danger : C.text
      }).setOrigin(0, 0.5).setDepth(2);

      const hint = this.add.text(width / 2 + pw / 2 - 24, y, item.hint, {
        fontFamily: 'Georgia, serif', fontSize: '12px', color: C.dim
      }).setOrigin(1, 0.5).setDepth(2);

      label.setInteractive({ useHandCursor: true });
      label.input.hitArea.setTo(-24,-10,290,41);
      label.on('pointerover', () => this.setIndex(i));
      label.on('pointerdown', () => { this.setIndex(i); this.activate(); });

      return { marker, label, hint };
    });

    // Footer
    this.add.text(width / 2, height / 2 + ph / 2 - 20,
      'Permainan sedang dijeda', {
      fontFamily: 'Georgia, serif', fontSize: '11px', color: C.dim
    }).setOrigin(0.5).setDepth(2);

    // Deskripsi opsi yang sedang disorot (mis. penjelasan tingkat kesulitan)
    this.descText = this.add.text(width / 2, height / 2 + ph / 2 - 44, '', {
      fontFamily: 'Georgia, serif', fontSize: '12px', color: C.goldSoft
    }).setOrigin(0.5).setDepth(2);

    // Papan ketuntas
    this.keyOptions=this.input.keyboard.addKey('O');
    this.keyLeft = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT);
    this.keyRight = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT);

    // Papan ketuntas
    this.keyUp = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
    this.keyDown = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN);
    this.keyEsc = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    this.keyP = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
    this.keyEnter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

    // Scene tidur ketika modal aktif.
    this.input.keyboard.enabled = true;

    // Aktifkan kembali saat scene kembali aktif (kembali dari modal audio)
    this.events.on('resume', () => {
      this.input.keyboard.enabled = true;
    });

    this.setIndex(0);

    // FIT keeps the logical viewport fixed during phone rotation.
  }

  preferences(){
    this.scene.pause();this.scene.launch('PreferencesScene',{returnTo:'PauseMenuScene'});
  }
  update() {
    if(Phaser.Input.Keyboard.JustDown(this.keyOptions)){this.preferences();return;}
    const up = Phaser.Input.Keyboard.JustDown(this.keyUp);
    const down = Phaser.Input.Keyboard.JustDown(this.keyDown);
    const confirm = Phaser.Input.Keyboard.JustDown(this.keyEnter);
    const back = Phaser.Input.Keyboard.JustDown(this.keyEsc) || Phaser.Input.Keyboard.JustDown(this.keyP);
    const leftRight = Phaser.Input.Keyboard.JustDown(this.keyLeft) || Phaser.Input.Keyboard.JustDown(this.keyRight);

    if (up) {
      this.setIndex((this.selectedIndex - 1 + this.items.length) % this.items.length);
    } else if (down) {
      this.setIndex((this.selectedIndex + 1) % this.items.length);
    } else if (confirm) {
      this.activate();
    } else if (back) {
      this.resumeGame();
    } else if (leftRight && this.items[this.selectedIndex].desc) {
      // Panah kiri/kanan memutar tingkat kesulitan langsung dari item terpilih
      this.cycleDifficulty();
    }
  }

  /** Putar tingkat kesulitan mudah → sedang → sulit → mudah ... */
  cycleDifficulty() {
    DifficultyManager.cycle();
    const item = this.items[this.selectedIndex];
    if (item && item.desc) {
      item.label = `TINGKAT: ${DifficultyManager.label}`;
      item.desc = DifficultyManager.settings.desc;
      this.entries[this.selectedIndex].label.setText(item.label);
    }
    AudioManager.playButtonClick();
    this.setIndex(this.selectedIndex);
  }

  setIndex(i) {
    this.selectedIndex = i;
    this.entries.forEach((entry, idx) => {
      const selected = idx === i;
      entry.marker.setText(selected ? '▸' : '');
      entry.label.setFontStyle(selected ? 'bold' : 'normal');
      if (this.items[idx].danger) {
        entry.label.setColor(selected ? '#e8988a' : C.danger);
      } else {
        entry.label.setColor(selected ? C.gold : C.text);
      }
    });

    // Tampilkan deskripsi opsi terpilih (tingkat kesulitan)
    if (this.descText) {
      this.descText.setText(this.items[i].desc || '');
    }
  }

  activate() {
    const item = this.items[this.selectedIndex];
    if (item && item.cb) item.cb();
  }

  resumeGame() {
    // Tutup menu jeda, bangunkan permainan, lalu aktifkan kembali fisika & musik
    this.scene.stop();
    this.scene.resume(this.returnScene);
    const game = this.scene.get(this.returnScene);
    if (game && game.resumeGame) game.resumeGame();
  }

  openAudio() {
    // Menu jeda dijeda sementara; modal audio akan mengembalikan ke sini saat ditutup
    this.scene.pause();
    this.scene.launch('AudioSettingsScene', { returnTo: 'PauseMenuScene' });
  }

  openHelp() {
    // Menu jeda dijeda sementara; layar bantuan mengembalikan ke sini
    this.scene.pause();
    this.scene.launch('InstructionsScene', { mode: 'pause', returnScene: this.returnScene });
  }

  restartLevel() {
    // Tutup menu, bangunkan permainan (fisika & musik), lalu ulangi level dari awal
    this.scene.stop();
    this.scene.resume(this.returnScene);
    const game = this.scene.get(this.returnScene);
    if (game && game.resumeGame) game.resumeGame();
    if (game && game.resetLevelProgress) {
      game.resetLevelProgress();
    } else {
      this.scene.start(this.returnScene, { level: 1, score: 0 });
    }
  }

  goTitle() {
    // SAVE SYSTEM: simpan checkpoint level & skor berjalan sebelum keluar,
    // sehingga pemain bisa melanjutkan perjalanan dari menu utama.
    const game = this.scene.get(this.returnScene);
    if (game?.saveProgress) game.saveProgress();
    const isEditor = game?.session?.mode === GAME_MODES.EDITOR;
    const level = game?.currentLevel;
    this.scene.stop(this.returnScene);
    this.scene.start(isEditor ? 'LevelEditorScene' : 'TitleScene', isEditor ? { level } : undefined);
  }
}
