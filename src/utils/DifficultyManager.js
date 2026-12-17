import { storage } from "kkn:src/core/Storage.js";
// ============================================================
// FILE: src/utils/DifficultyManager.js
// Pengaturan tingkat kesulitan game (MUDAH / SEDANG / SULIT).
// - Persisten di localStorage
// - Dipakai oleh GameScene (nyawa & kecepatan hantu),
//   Player (durasi kebal/i-frames), serta menu pilihan.
// ============================================================

const STORAGE_KEY = 'kkn_difficulty';

export const DIFFICULTY_PRESETS = {
  easy: {
    key: 'easy',
    label: 'MUDAH',
    lives: 5,          // jumlah nyawa (hati) pemain
    ghostSpeed: 0.7,   // pengali kecepatan patroli hantu
    iframes: 2.8,      // durasi kebal setelah kena hit (detik)
    desc: '5 nyawa, hantu lambat, kebal lebih lama'
  },
  normal: {
    key: 'normal',
    label: 'SEDANG',
    lives: 3,
    ghostSpeed: 1.0,
    iframes: 2.0,
    desc: '3 nyawa, hantu dengan kecepatan standar'
  },
  hard: {
    key: 'hard',
    label: 'SULIT',
    lives: 2,
    ghostSpeed: 1.35,
    iframes: 1.4,
    desc: '2 nyawa, hantu cepat & kebal sesaat'
  }
};

const ORDER = ['easy', 'normal', 'hard'];

class DifficultyManager {
  constructor() {
    const saved = storage.getItem(STORAGE_KEY);
    this.current = DIFFICULTY_PRESETS[saved] ? saved : 'normal';
  }

  /** Preset kesulitan aktif */
  get settings() {
    return DIFFICULTY_PRESETS[this.current];
  }

  /** Label aktif, mis. "SEDANG" */
  get label() {
    return this.settings.label;
  }

  set(key) {
    if (DIFFICULTY_PRESETS[key]) {
      this.current = key;
      storage.setItem(STORAGE_KEY, key);
    }
  }

  /** Berputar mudah → sedang → sulit → mudah ... */
  cycle() {
    const i = (ORDER.indexOf(this.current) + 1) % ORDER.length;
    this.set(ORDER[i]);
    return this.settings;
  }
}

export default new DifficultyManager();
