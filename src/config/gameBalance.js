// ============================================================
// FILE: src/config/gameBalance.js
// Konstanta penyeimbang gameplay — sentral agar mudah di-tune
// tanpa menyentuh logika scene.
// ============================================================

/** Durasi aura Tolak Bala setelah mengambil jamu (milidetik) */
export const JAMU_AURA_MS = 6000;

/** Jendela rantai combo koin: ambil koin berikutnya sebelum habis (ms) */
export const COMBO_CHAIN_MS = 2000;

/** Multiplier combo maksimum (x2..xCOMBO_MAX) */
export const COMBO_MAX = 4;

/**
 * Batas & aturan penilaian rating 1–3 bintang per level:
 * - 3 Bintang: koin terkumpul >= 80% dan jumlah kematian = 0
 * - 2 Bintang: koin terkumpul >= 50% dan jumlah kematian <= 2
 * - 1 Bintang: menyelesaikan level (di bawah syarat 2 atau 3 bintang)
 */
export const STAR_RATING_RULES = {
  threeStars: {
    minCoinPercent: 80,
    maxDeaths: 0,
    label: 'PENJELAJAH TELADAN'
  },
  twoStars: {
    minCoinPercent: 50,
    maxDeaths: 2,
    label: 'SURVIVOR TANGGUH'
  },
  oneStar: {
    label: 'LULUS RINTANGAN'
  }
};

/**
 * Hitung rating 1–3 bintang berdasarkan persentase koin dan jumlah kematian.
 * @param {number} collectedCoins Jumlah koin yang berhasil dikumpulkan
 * @param {number} totalCoins Total koin yang tersedia pada level
 * @param {number} deaths Jumlah kematian pemain selama menyelesaikan level
 * @returns {{ stars: number, label: string, collectedCoins: number, totalCoins: number, coinPercent: number, deaths: number }}
 */
export function calculateLevelRating(collectedCoins, totalCoins, deaths) {
  const safeTotal = Math.max(0, Math.floor(Number(totalCoins) || 0));
  const safeCollected = Math.min(
    Math.max(0, Math.floor(Number(collectedCoins) || 0)),
    safeTotal
  );
  const safeDeaths = Math.max(0, Math.floor(Number(deaths) || 0));

  const coinPercent = safeTotal > 0
    ? Math.round((safeCollected / safeTotal) * 100)
    : 100;

  let stars = 1;
  let label = STAR_RATING_RULES.oneStar.label;

  if (
    coinPercent >= STAR_RATING_RULES.threeStars.minCoinPercent &&
    safeDeaths <= STAR_RATING_RULES.threeStars.maxDeaths
  ) {
    stars = 3;
    label = STAR_RATING_RULES.threeStars.label;
  } else if (
    coinPercent >= STAR_RATING_RULES.twoStars.minCoinPercent &&
    safeDeaths <= STAR_RATING_RULES.twoStars.maxDeaths
  ) {
    stars = 2;
    label = STAR_RATING_RULES.twoStars.label;
  }

  return {
    stars,
    label,
    collectedCoins: safeCollected,
    totalCoins: safeTotal,
    coinPercent,
    deaths: safeDeaths
  };
}
