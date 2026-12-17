import { storage } from '../core/Storage.js';
import Phaser from 'phaser';

/**
 * AudioManager:
 * Mengelola pemutaran musik latar (BGM) dan sound effect (SFX)
 * dengan persistensi pengaturan di storage.
 */
class AudioManager {
  constructor() {
    this.currentMusic = null;
    this.currentKey = null;

    // Baca pengaturan dari localStorage (atau default)
    this.musicEnabled = storage.getItem('kkn_music_enabled') !== 'false';
    const savedMusicVol = storage.getItem('kkn_music_volume');
    this.musicVolume = Number.isFinite(parseFloat(savedMusicVol)) ? Math.max(0, Math.min(1, parseFloat(savedMusicVol))) : 0.7;

    this.sfxEnabled = storage.getItem('kkn_sfx_enabled') !== 'false';
    const savedSfxVol = storage.getItem('kkn_sfx_volume');
    this.sfxVolume = Number.isFinite(parseFloat(savedSfxVol)) ? Math.max(0, Math.min(1, parseFloat(savedSfxVol))) : 0.8;

    this.audioContext = null;
    this.unlocked = false;
    // Permintaan musik yang menunggu audio context terbuka (autoplay policy)
    this.pendingMusic = null;

    // Pasang listener global untuk membuka audio context saat pemain berinteraksi pertama kali
    if (typeof window !== 'undefined') {
      const unlockHandler = () => {
        this.unlockAudio();
        window.removeEventListener('pointerdown', unlockHandler);
        window.removeEventListener('keydown', unlockHandler);
        window.removeEventListener('touchstart', unlockHandler);
      };
      window.addEventListener('pointerdown', unlockHandler);
      window.addEventListener('keydown', unlockHandler);
      window.addEventListener('touchstart', unlockHandler);
    }
  }

  /**
   * Buka kunci audio context browser pada interaksi pertama pemain.
   * PENTING: selalu pastikan context AKTIF dalam keadaan 'running' —
   * jangan early-return hanya karena flag unlocked, karena bisa saja
   * context yang running bukan context yang dipakai game (Phaser).
   */
  unlockAudio(scene = null) {
    try {
      // Prioritaskan context milik Phaser bila tersedia — musik & seluruh
      // audio game mengalir lewat context ini. Bila dipanggil dari listener
      // global (tanpa scene), gunakan scene yang menunggu musik agar context
      // yang dibuka tepat context game.
      const targetScene = scene || (this.pendingMusic && this.pendingMusic.scene);
      if (targetScene && targetScene.sound && targetScene.sound.context) {
        this.audioContext = targetScene.sound.context;
      } else if (!this.audioContext && (window.AudioContext || window.webkitAudioContext)) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.audioContext = new AudioCtx();
      }

      if (this.audioContext && this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }

      this.unlocked = Boolean(
        this.audioContext && this.audioContext.state === 'running'
      );

      // Context baru saja terbuka — mainkan ulang musik yang sempat gagal
      // dicoba sebelum interaksi pertama (permintaan tidak boleh hilang)
      if (this.unlocked && this.pendingMusic) {
        const p = this.pendingMusic;
        this.pendingMusic = null;
        this.playMusic(p.scene, p.key, p.loop);
      }
    } catch (e) {
      console.warn('AudioContext resume notice:', e);
    }
  }

  /**
   * Mainkan Musik Latar (BGM) secara looping dan mulus
   * @param {Phaser.Scene} scene
   * @param {string} key
   * @param {boolean} loop
   */
  playMusic(scene, key, loop = true) {
    if (!scene || !scene.sound) return;

    // Catat permintaan — bila browser masih memblokir audio (belum ada
    // interaksi), permintaan ini diputar ulang otomatis saat terbuka
    this.pendingMusic = { scene, key, loop };

    this.unlockAudio(scene);

    // Jika lagu yang sama sedang berjalan/dijeda, cukup lanjutkan & sesuaikan volume
    if (this.currentMusic && this.currentKey === key) {
      if (this.currentMusic.isPaused) {
        this.currentMusic.resume();
        this.updateMusicVolume();
        this.pendingMusic = null;
        return;
      }
      if (this.currentMusic.isPlaying) {
        this.updateMusicVolume();
        this.pendingMusic = null;
        return;
      }
    }

    // Hentikan musik sebelumnya jika ada
    this.stopMusic(scene);

    try {
      if (scene.cache.audio.exists(key)) {
        const vol = this.musicEnabled ? this.musicVolume : 0;
        this.currentMusic = scene.sound.add(key, {
          volume: vol,
          loop: loop
        });
        this.currentMusic.play();
        this.currentKey = key;
        this.pendingMusic = null;
      }
    } catch (e) {
      console.warn(`Gagal memutar musik ${key}:`, e);
    }
  }

  /**
   * Hentikan BGM aktif
   */
  stopMusic(scene = null) {
    if (this.currentMusic) {
      try {
        if (this.currentMusic.isPlaying) {
          this.currentMusic.stop();
        }
        this.currentMusic.destroy();
      } catch (e) {
        // ignore
      }
      this.currentMusic = null;
      this.currentKey = null;
    }
  }

  updateMusicVolume() {
    if (this.currentMusic) {
      const vol = this.musicEnabled ? this.musicVolume : 0;
      this.currentMusic.setVolume(vol);
    }
  }

  /**
   * Jeda musik BGM aktif tanpa memusnahkannya —
   * posisi lagu tetap tersimpan saat menu jeda dibuka.
   */
  pauseMusic() {
    if (this.currentMusic && this.currentMusic.isPlaying) {
      this.currentMusic.pause();
    }
  }

  /**
   * Lanjutkan musik BGM yang dijeda, tepat dari posisi terakhir.
   */
  resumeMusic() {
    if (this.currentMusic && this.currentMusic.isPaused) {
      this.currentMusic.resume();
      this.updateMusicVolume();
    }
  }

  setMusicVolume(vol) {
    this.musicVolume = Phaser.Math.Clamp(vol, 0, 1);
    storage.setItem('kkn_music_volume', this.musicVolume.toString());
    this.updateMusicVolume();
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    storage.setItem('kkn_music_enabled', this.musicEnabled.toString());
    this.updateMusicVolume();
  }

  setSfxVolume(vol) {
    this.sfxVolume = Phaser.Math.Clamp(vol, 0, 1);
    storage.setItem('kkn_sfx_volume', this.sfxVolume.toString());
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = Boolean(enabled);
    storage.setItem('kkn_sfx_enabled', this.sfxEnabled.toString());
  }

  // ==========================================
  // SINTESIS SOUND EFFECT (Web Audio API)
  // Menghasilkan efek suara interaksi yang jernih,
  // tanpa dependensi file eksternal yang hilang.
  // ==========================================

  getAudioContext() {
    if (!this.audioContext && (window.AudioContext || window.webkitAudioContext)) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.audioContext = new AudioCtx();
    }
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    return this.audioContext;
  }

  playTone(freq, type, duration, startVol = 0.3, endVol = 0.001, freqSlideTo = null) {
    if (!this.sfxEnabled || this.sfxVolume <= 0) return;

    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      if (freqSlideTo !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqSlideTo), ctx.currentTime + duration);
      }

      const effectiveVol = startVol * this.sfxVolume;
      gain.gain.setValueAtTime(effectiveVol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, endVol * this.sfxVolume), ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Audio context might be restricted before gesture
    }
  }

  playJump() {
    // Sapuan nada melompat naik (spring chirp)
    this.playTone(200, 'sine', 0.14, 0.25, 0.01, 460);
  }

  playHeadBump() {
    // Benturan kepala ke pijakan (Mario style thump)
    this.playTone(130, 'square', 0.09, 0.22, 0.01, 75);
  }

  playCoin() {
    // Lonceng koin emas berkilau (double chime)
    if (!this.sfxEnabled || this.sfxVolume <= 0) return;
    this.playTone(987.77, 'sine', 0.15, 0.25, 0.01);
    setTimeout(() => {
      this.playTone(1318.51, 'sine', 0.25, 0.3, 0.01);
    }, 70);
  }

  playJamu() {
    // Arpeggio tolak bala mistis yang bertenaga
    if (!this.sfxEnabled || this.sfxVolume <= 0) return;
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 'triangle', 0.25, 0.28, 0.01);
      }, idx * 75);
    });
  }

  playHurt() {
    // Sentakan kejut horor (low frequency distortion)
    this.playTone(160, 'sawtooth', 0.28, 0.35, 0.01, 45);
  }

  playFall() {
    // Terperosok jurang (descending eerie pitch)
    this.playTone(280, 'sawtooth', 0.5, 0.3, 0.01, 35);
  }

  playButtonClick() {
    // Klik tombol UI
    this.playTone(850, 'sine', 0.04, 0.2, 0.01, 550);
  }

  playGoal() {
    // Fanfare mistis mencapai Posko KKN
    if (!this.sfxEnabled || this.sfxVolume <= 0) return;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 'triangle', 0.35, 0.32, 0.01);
      }, idx * 90);
    });
  }

  playVictory() {
    // Fanfare kemenangan tamat game
    if (!this.sfxEnabled || this.sfxVolume <= 0) return;
    const melody = [523.25, 659.25, 783.99, 1046.50, 1318.51];
    melody.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 'sine', 0.4, 0.35, 0.01);
      }, idx * 120);
    });
  }

  playGameOver() {
    // Suara kekalahan horor
    if (!this.sfxEnabled || this.sfxVolume <= 0) return;
    const notes = [220, 196, 174.61, 146.83];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 'sawtooth', 0.35, 0.35, 0.01);
      }, idx * 110);
    });
  }
}

export default new AudioManager();
