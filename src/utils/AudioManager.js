import { storage } from "kkn:src/core/Storage.js";
import {Soundtrack} from "kkn:src/utils/Soundtrack.js";

/**
 * AudioManager:
 * Mengelola pemutaran musik latar (BGM) dan sound effect (SFX)
 * dengan persistensi pengaturan di storage.
 */
class AudioManager {
  constructor() {
    // Baca pengaturan dari localStorage (atau default)
    this.musicEnabled = storage.getItem('kkn_music_enabled') !== 'false';
    const savedMusicVol = storage.getItem('kkn_music_volume');
    this.musicVolume = Number.isFinite(parseFloat(savedMusicVol)) ? Math.max(0, Math.min(1, parseFloat(savedMusicVol))) : 0.7;

    this.sfxEnabled = storage.getItem('kkn_sfx_enabled') !== 'false';
    const savedSfxVol = storage.getItem('kkn_sfx_volume');
    this.sfxVolume = Number.isFinite(parseFloat(savedSfxVol)) ? Math.max(0, Math.min(1, parseFloat(savedSfxVol))) : 0.8;

    this.audioContext = null;
    this.music=new Soundtrack({context:()=>this.getAudioContext()});
    this.updateMusicVolume();
    if(typeof window!=='undefined'&&typeof document!=='undefined'){
      this.music.bind(window,document);
    }
  }
  unlockAudio(){
    this.music.activate();
    if(this.sfxEnabled)this.getAudioContext();
  }
  playMusic(scene,key,loop=true){
    this.music.select(key,loop);
  }
  stopMusic(){this.music.cancel();this.music.key=null;}
  updateMusicVolume(){this.music.setMix(this.musicEnabled,this.musicVolume);}
  pauseMusic(){this.music.paused=true;this.music.sync();}
  resumeMusic(){this.music.paused=false;this.music.sync();}
  audition(active){
    this.music.preview=active;
    if(active)this.music.retry();else this.music.sync();
  }
  setMusicVolume(vol) {
    this.musicVolume = Math.min(1,Math.max(0,Number(vol)||0));
    storage.setItem('kkn_music_volume', this.musicVolume.toString());
    this.updateMusicVolume();
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    storage.setItem('kkn_music_enabled', this.musicEnabled.toString());
    this.updateMusicVolume();
  }

  setSfxVolume(vol) {
    this.sfxVolume = Math.min(1,Math.max(0,Number(vol)||0));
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
    const Type=globalThis.AudioContext||globalThis.webkitAudioContext;
    if(!Type)return null;
    try{
      if(!this.audioContext||this.audioContext.state==='closed')this.audioContext=new Type();
      if(['suspended','interrupted'].includes(this.audioContext.state))this.audioContext.resume()?.catch(()=>{});
      return this.audioContext;
    }catch{return null;}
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
