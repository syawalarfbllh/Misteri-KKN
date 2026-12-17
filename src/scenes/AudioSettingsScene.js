import Phaser from "kkn:vendor/phaser-adapter.js";
import AudioManager from "kkn:src/utils/AudioManager.js";

/**
 * AudioSettingsScene:
 * Modal Pengaturan Musik & Sound Effect.
 * Dapat dipanggil dari TitleScene maupun selama gameplay di GameScene.
 * Perubahan tersimpan secara persisten di localStorage.
 */
export default class AudioSettingsScene extends Phaser.Scene {
  constructor() {
    super('AudioSettingsScene');
  }

  init(data) {
    this.returnTo = data.returnTo || null;
  }

  create() {
    // Modal harus selalu di lapisan paling atas (urutan render scene
    // mengikuti daftar config, bukan urutan launch — jadi dipaksa manual)
    this.scene.bringToTop();

    const { width, height } = this.scale;

    // 1. Overlay Latar Belakang Gelap Transparan (klik di luarnya = tutup)
    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.78)
      .setInteractive()
      .on('pointerdown', () => this.closeModal())
      .setDepth(100);

    // 2. Kotak Modal Pengaturan (interaktif agar klik tembusnya terblokir)
    const panelW = 540;
    const panelH = 390;
    const panelX = width / 2;
    const panelY = height / 2;

    const panelBg = this.add.rectangle(panelX, panelY, panelW, panelH, 0x090d16, 0.96)
      .setStrokeStyle(2, 0xf59e0b)
      .setInteractive()
      .setDepth(101);

    // Header Modal
    this.add.text(panelX, panelY - panelH / 2 + 28, 'PENGATURAN SUARA', {
      fontSize: '18px',
      color: '#fbbf24',
      fontStyle: 'bold',
      fontFamily: 'serif'
    }).setOrigin(0.5).setDepth(102);

    this.musicStatus=this.add.text(panelX, panelY-136, AudioManager.music.status,{
      fontSize:'15px',color:'#9fe1c3',fontFamily:'Arial,sans-serif'
    }).setOrigin(.5).setDepth(102);
    this.events.once('shutdown',()=>AudioManager.audition(false));
    this.testMusic=this.add.rectangle(panelX-118,panelY+157,212,42,0x204340)
      .setDepth(105).setStrokeStyle(1,0xb89a68).setInteractive({useHandCursor:true});
    this.add.text(panelX-118,panelY+157,'UJI MUSIK   •   U',{fontSize:'15px',color:'#ffe3ac',fontFamily:'Arial,sans-serif'})
      .setOrigin(.5).setDepth(106);
    this.testMusic.on('pointerdown',()=>this.audition());
    this.keyTest=this.input.keyboard.addKey('U');

    // 3. SEKSI 1: PENGATURAN MUSIK LATAR (BGM)
    const musicSectionY = panelY - 55;
    this.createAudioSection(
      panelX,
      musicSectionY,
      panelW - 60,
      'MUSIK LATAR',
      AudioManager.musicEnabled,
      AudioManager.musicVolume,
      (enabled) => {
        AudioManager.setMusicEnabled(enabled);
      },
      (vol) => {
        AudioManager.setMusicVolume(vol);
      },
      false
    );

    // 4. SEKSI 2: PENGATURAN SOUND EFFECT (SFX)
    const sfxSectionY = panelY + 65;
    this.createAudioSection(
      panelX,
      sfxSectionY,
      panelW - 60,
      'EFEK SUARA',
      AudioManager.sfxEnabled,
      AudioManager.sfxVolume,
      (enabled) => {
        AudioManager.setSfxEnabled(enabled);
        if (enabled) AudioManager.playCoin();
      },
      (vol) => {
        AudioManager.setSfxVolume(vol);
        AudioManager.playCoin();
      },
      true
    );

    // 5. Tombol Tutup & Simpan
    const closeBtnY = panelY + panelH / 2 - 38;
    const closeBtn = this.add.container(panelX+118, closeBtnY).setDepth(105);

    const closeBg = this.add.rectangle(0, 0, 220, 38, 0x1e293b, 1)
      .setStrokeStyle(1.5, 0x22c55e);

    const closeText = this.add.text(0, 0, 'SIMPAN & TUTUP', {
      fontSize: '13px',
      color: '#4ade80',
      fontStyle: 'bold',
      fontFamily: 'sans-serif'
    }).setOrigin(0.5);

    closeBtn.add([closeBg, closeText]);
    closeBtn.setSize(220, 38);
    closeBtn.setInteractive({ useHandCursor: true });

    closeBtn.on('pointerover', () => {
      closeBg.setFillStyle(0x22c55e, 1);
      closeText.setColor('#090d16');
    });

    closeBtn.on('pointerout', () => {
      closeBg.setFillStyle(0x1e293b, 1);
      closeText.setColor('#4ade80');
    });

    closeBtn.on('pointerdown', () => {
      AudioManager.playButtonClick();
      this.closeModal();
    });

    // Shortcut ESC atau ENTER untuk menutup modal
    this.keyEsc = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    this.keyEnter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
  }

  audition(){
    this.checkMix();
    AudioManager.audition(true);
  }
  update() {
    if(Phaser.Input.Keyboard.JustDown(this.keyTest))this.audition();
    const message=AudioManager.music.status;
    if(message!==this.musicStatus.text)this.musicStatus.setText(message);

    if (Phaser.Input.Keyboard.JustDown(this.keyEsc) || Phaser.Input.Keyboard.JustDown(this.keyEnter)) {
      this.closeModal();
    }
  }

  createAudioSection(centerX, centerY, width, title, initialEnabled, initialVolume, onToggle, onVolumeChange, isSfx) {
    let enabled = initialEnabled;
    let volume = initialVolume;

    // Kotak Kontainer Seksi
    const box = this.add.rectangle(centerX, centerY, width, 95, 0x0f172a, 0.85)
      .setStrokeStyle(1, 0x334155)
      .setDepth(102);

    // Judul Seksi
    this.add.text(centerX - width / 2 + 18, centerY - 28, title, {
      fontSize: '13px',
      color: '#f8fafc',
      fontStyle: 'bold',
      fontFamily: 'sans-serif'
    }).setOrigin(0, 0.5).setDepth(103);

    // Tombol Toggle ON/OFF
    const toggleBtn = this.add.container(centerX + width / 2 - 75, centerY - 28).setDepth(103);
    const toggleBg = this.add.rectangle(0, 0, 110, 26, enabled ? 0x166534 : 0x7f1d1d, 1)
      .setStrokeStyle(1, enabled ? 0x22c55e : 0xef4444);
    const toggleLabel = this.add.text(0, 0, enabled ? '● AKTIF' : '○ MATI', {
      fontSize: '11px',
      color: '#f8fafc',
      fontStyle: 'bold',
      fontFamily: 'sans-serif'
    }).setOrigin(0.5);

    toggleBtn.add([toggleBg, toggleLabel]);
    toggleBtn.setSize(110, 26);
    toggleBtn.setInteractive({ useHandCursor: true });

    // Slider Bar Visual
    const barW = 200;
    const barH = 14;
    const barX = centerX - 25;
    const barY = centerY + 18;

    const barBg = this.add.rectangle(barX, barY, barW, barH, 0x1e293b, 1)
      .setStrokeStyle(1, 0x475569)
      .setDepth(103);

    const fillBar = this.add.rectangle(barX - barW / 2, barY, barW * volume, barH - 4, 0x38bdf8, 1)
      .setOrigin(0, 0.5)
      .setDepth(104);

    const percentText = this.add.text(centerX + 115, barY, `${Math.round(volume * 100)}%`, {
      fontSize: '12px',
      color: '#38bdf8',
      fontStyle: 'bold',
      fontFamily: 'monospace'
    }).setOrigin(0, 0.5).setDepth(103);

    const updateVisuals = () => {
      toggleBg.setFillStyle(enabled ? 0x166534 : 0x7f1d1d, 1);
      toggleBg.setStrokeStyle(1, enabled ? 0x22c55e : 0xef4444);
      toggleLabel.setText(enabled ? '● AKTIF' : '○ MATI');

      fillBar.width = Math.max(0, barW * volume);
      fillBar.setFillStyle(enabled ? 0x38bdf8 : 0x64748b, 1);
      percentText.setText(`${Math.round(volume * 100)}%`);
      percentText.setColor(enabled ? '#38bdf8' : '#64748b');
    };

    if(!isSfx)this.checkMix=()=>{
      if(!volume){volume=.65;onVolumeChange(volume);}
      if(!enabled){enabled=true;onToggle(true);}
      updateVisuals();
    };
    toggleBtn.on('pointerdown', () => {
      enabled = !enabled;
      onToggle(enabled);
      updateVisuals();
    });

    // Tombol [-] Kurang Volume
    const minusBtn = this.add.container(centerX - width / 2 + 35, barY).setDepth(103);
    const minusBg = this.add.rectangle(0, 0, 32, 24, 0x1e293b, 1).setStrokeStyle(1, 0x475569);
    const minusLabel = this.add.text(0, 0, '−', { fontSize: '16px', color: '#f8fafc', fontStyle: 'bold' }).setOrigin(0.5);
    minusBtn.add([minusBg, minusLabel]);
    minusBtn.setSize(32, 24);
    minusBtn.setInteractive({ useHandCursor: true });

    minusBtn.on('pointerdown', () => {
      volume = Math.max(0, Math.round((volume - 0.1) * 10) / 10);
      onVolumeChange(volume);
      updateVisuals();
    });

    // Tombol [+] Tambah Volume
    const plusBtn = this.add.container(centerX + width / 2 - 35, barY).setDepth(103);
    const plusBg = this.add.rectangle(0, 0, 32, 24, 0x1e293b, 1).setStrokeStyle(1, 0x475569);
    const plusLabel = this.add.text(0, 0, '+', { fontSize: '16px', color: '#f8fafc', fontStyle: 'bold' }).setOrigin(0.5);
    plusBtn.add([plusBg, plusLabel]);
    plusBtn.setSize(32, 24);
    plusBtn.setInteractive({ useHandCursor: true });

    plusBtn.on('pointerdown', () => {
      volume = Math.min(1, Math.round((volume + 0.1) * 10) / 10);
      onVolumeChange(volume);
      updateVisuals();
    });

    // Klik langsung pada bar untuk mengatur volume
    barBg.setInteractive({ useHandCursor: true });
    barBg.on('pointerdown', (pointer) => {
      const clickX = pointer.x;
      const leftX = barX - barW / 2;
      const ratio = Phaser.Math.Clamp((clickX - leftX) / barW, 0, 1);
      volume = Math.round(ratio * 100) / 100;
      onVolumeChange(volume);
      updateVisuals();
    });

    updateVisuals();
  }

  closeModal() {
    this.scene.stop();
    if (this.returnTo) {
      this.scene.resume(this.returnTo);

      // Bila yang kembali adalah scene permainan yang sedang dijeda,
      // aktifkan kembali fisika & musiknya
      const target = this.scene.get(this.returnTo);
      if (target && target.resumeGame && target.isPaused) target.resumeGame();
    }
  }
}

