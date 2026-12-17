// ============================================================
// FILE: src/utils/SaveManager.js
// Save System — menyimpan progres perjalanan pemain ke localStorage:
// - Checkpoint otomatis saat menuntaskan suatu level (lanjut ke level berikut)
// - Checkpoint manual saat keluar ke menu dari menu jeda
// - Menu utama menampilkan "LANJUTKAN PERJALANAN" bila ada save
// - Save dihapus saat memulai permainan baru / menuntaskan permainan
// ============================================================

import { saveRepository } from "kkn:src/systems/SaveRepository.js";
import { storage } from "kkn:src/core/Storage.js";
const RATINGS_STORAGE_KEY = 'kkn_level_ratings_v1';

function sanitizeRatingEntry(entry) {
  if (!entry || typeof entry !== 'object') return null;
  const stars = Math.min(3, Math.max(1, Math.floor(Number(entry.stars) || 0)));
  if (!Number.isFinite(Number(entry.stars)) || Number(entry.stars) < 1) return null;

  const totalCoins = Math.max(0, Math.floor(Number(entry.totalCoins) || 0));
  const bestCoins = Math.min(Math.max(0, Math.floor(Number(entry.bestCoins) || 0)), totalCoins);
  const coinPercent = Math.min(100, Math.max(0, Math.round(Number(entry.coinPercent) || 0)));
  const minDeaths = Math.max(0, Math.floor(Number(entry.minDeaths) || 0));
  const bestScore = Math.max(0, Math.floor(Number(entry.bestScore) || 0));

  return {
    stars,
    bestCoins,
    totalCoins,
    coinPercent,
    minDeaths,
    bestScore,
    updatedAt: Number(entry.updatedAt) || 0
  };
}

const SaveManager = {
  // Compatibility facade: menus and rating code share the same repository.
  load(slot) { return saveRepository.load(slot); },
  get activeSlot() { return saveRepository.activeSlot; },
  selectSlot(slot) { return saveRepository.select(slot); },
  listSlots() { return saveRepository.list(); },
  hasSave() { return this.load() !== null; },

  /** Baca seluruh rating bintang per level dari localStorage */
  loadRatings() {
    try {
      const raw = storage.getItem(RATINGS_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return {};

      const clean = {};
      Object.keys(parsed).forEach(key => {
        const sanitized = sanitizeRatingEntry(parsed[key]);
        if (sanitized) clean[String(key)] = sanitized;
      });
      return clean;
    } catch (e) {
      return {};
    }
  },

  /** Ambil rating tersimpan untuk satu level (null bila belum pernah selesai) */
  getLevelRating(level) {
    const key = String(Number(level) || 1);
    const all = this.loadRatings();
    return all[key] || null;
  },

  /** Ambil peta rating untuk seluruh level [1, 2, 3] */
  getAllLevelRatings(levels = [1, 2, 3]) {
    const all = this.loadRatings();
    const result = {};
    levels.forEach(lvl => {
      result[lvl] = all[String(lvl)] || null;
    });
    return result;
  },

  /**
   * Simpan rating bintang untuk suatu level.
   * Jika sudah ada rating sebelumnya, hanya perbarui bila rating bintang
   * baru lebih tinggi (atau bintang sama namun persentase koin / kematian lebih baik).
   * @returns {{ record: object, isNewBest: boolean, isUpdated: boolean }}
   */
  saveLevelRating(level, ratingData) {
    const lvlKey = String(Number(level) || 1);
    const all = this.loadRatings();
    const prev = all[lvlKey] || null;

    const totalCoins = Math.max(0, Math.floor(Number(ratingData.totalCoins) || 0));
    const bestCoins = Math.min(
      Math.max(0, Math.floor(Number(ratingData.bestCoins ?? ratingData.collectedCoins) || 0)),
      totalCoins
    );
    const coinPercent = Math.min(100, Math.max(0, Math.round(Number(ratingData.coinPercent) || 0)));
    const minDeaths = Math.max(0, Math.floor(Number(ratingData.deaths ?? ratingData.minDeaths) || 0));
    const stars = Math.min(3, Math.max(1, Math.floor(Number(ratingData.stars) || 1)));
    const bestScore = Math.max(0, Math.floor(Number(ratingData.score ?? ratingData.bestScore) || 0));

    const candidate = {
      stars,
      bestCoins,
      totalCoins,
      coinPercent,
      minDeaths,
      bestScore,
      updatedAt: Date.now()
    };

    let shouldSave = false;
    let isNewBest = false;

    if (!prev) {
      shouldSave = true;
      isNewBest = true;
    } else if (candidate.stars > prev.stars) {
      shouldSave = true;
      isNewBest = true;
    } else if (candidate.stars === prev.stars) {
      const betterCoinPct = candidate.coinPercent > prev.coinPercent;
      const samePctFewerDeaths =
        candidate.coinPercent === prev.coinPercent && candidate.minDeaths < prev.minDeaths;
      const sameCoreBetterScore =
        candidate.coinPercent === prev.coinPercent &&
        candidate.minDeaths === prev.minDeaths &&
        candidate.bestScore > (prev.bestScore || 0);

      if (betterCoinPct || samePctFewerDeaths || sameCoreBetterScore) {
        shouldSave = true;
      }
    }

    if (shouldSave) {
      all[lvlKey] = candidate;
      try {
        storage.setItem(RATINGS_STORAGE_KEY, JSON.stringify(all));
      } catch (e) {
        /* abaikan */
      }
      return { record: candidate, isNewBest, isUpdated: true };
    }

    return { record: prev, isNewBest: false, isUpdated: false };
  },

  /** Hitung total bintang terkumpul across semua level (default 3 level = maks 9) */
  getTotalStars(levels = [1, 2, 3]) {
    const all = this.loadRatings();
    let earned = 0;
    levels.forEach(lvl => {
      const entry = all[String(lvl)];
      if (entry && entry.stars) earned += entry.stars;
    });
    return { earned, max: levels.length * 3 };
  },

  /** Hapus save (permainan baru / permainan tuntas — rating level tetap dipertahankan) */
  clearSave() { saveRepository.clear(); },

  /**
   * Ringkasan progres untuk ditampilkan di menu utama,
   * misal "Level 2 • Skor 340". Mengembalikan null bila tak ada save.
   */
  getSummaryText() {
    const d = this.load();
    if (!d) return null;
    return `Slot ${this.activeSlot} • Level ${d.level} • Skor ${d.score}${d.checkpoint !== null ? ' • CP ' + (d.checkpoint + 1) : ''}`;
  }
};

export default SaveManager;
