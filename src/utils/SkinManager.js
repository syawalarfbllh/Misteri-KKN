import { storage } from "kkn:src/core/Storage.js";
// ============================================================
// FILE: src/utils/SkinManager.js
// Ekonomi skin karakter — koin hasil permainan bisa dibelanjakan:
// - Dompet koin tersimpan di localStorage
// - Tiap level tuntas: koin yang dikumpulkan masuk dompet (+bonus)
// - Skin dibeli sekali, dipakai bebas, pilihan tersimpan
// ============================================================

const KEY_COINS = 'kkn_skin_coins';
const KEY_OWNED = 'kkn_skin_owned';
const KEY_EQUIPPED = 'kkn_skin_equipped';

/** Katalog skin — id 'default' selalu dimiliki */
export const SKINS = [
  {
    id: 'default',
    name: 'MAHASISWA',
    desc: 'Kaus kampus dan sepatu putih.\nPakaian asli sang penjelajah.',
    price: 0
  },
  {
    id: 'shadow',
    name: 'PENUNGGU MALAM',
    desc: 'Bertukar menjadi bayangan\nyang menunggu di tepi hutan.',
    price: 300,
    accent: 0x5a6b8c
  },
  {
    id: 'blood',
    name: 'PENARI RITUAL',
    desc: 'Sesaji pesta tua\ndi bawah cahaya purnama.',
    price: 600,
    accent: 0xa84444
  }
];

/** Bonus koin tambahan setiap kali menyelesaikan satu level */
export const GOAL_COIN_BONUS = 100;

const SkinManager = {
  /** Baca dompet koin */
  get coins() {
    const v = parseInt(storage.getItem(KEY_COINS), 10);
    return Number.isFinite(v) && v > 0 ? v : 0;
  },

  /** Tambah koin ke dompet */
  addCoins(amount) {
    const delta = Number.isFinite(amount) ? Math.round(amount) : 0;
    const next = Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, this.coins + delta));
    storage.setItem(KEY_COINS, String(next));
    return next;
  },

  /** Belanjakan koin; false bila dompet tidak cukup */
  spendCoins(amount) {
    if (!Number.isFinite(amount) || amount < 0 || this.coins < amount) return false;
    this.addCoins(-amount);
    return true;
  },

  /** Daftar id skin yang sudah dimiliki (selalu termasuk 'default') */
  getOwned() {
    try {
      const arr = JSON.parse(storage.getItem(KEY_OWNED) || '[]');
      return Array.isArray(arr) ? [...new Set(arr.filter(id => SKINS.some(s => s.id === id)))] : [];
    } catch (e) {
      return [];
    }
  },

  isOwned(id) {
    return id === 'default' || this.getOwned().includes(id);
  },

  /** Skin yang sedang dipakai */
  getEquipped() {
    const id = storage.getItem(KEY_EQUIPPED);
    return this.isOwned(id) ? id : 'default';
  },

  /** Pakai skin (hanya bila dimiliki); mengembalikan id yang aktif */
  equip(id) {
    if (!this.isOwned(id)) return this.getEquipped();
    storage.setItem(KEY_EQUIPPED, id);
    return id;
  },

  /**
   * Beli skin: potong dompet, catat kepemilikan, dan langsung dipakai.
   * @returns {'purchased'|'owned'|'poor'}
   */
  buy(id) {
    const skin = SKINS.find(s => s.id === id);
    if (!skin) return 'poor';
    if (this.isOwned(id)) return 'owned';
    if (!this.spendCoins(skin.price)) return 'poor';

    const owned = this.getOwned();
    owned.push(id);
    storage.setItem(KEY_OWNED, JSON.stringify(owned));
    this.equip(id);
    return 'purchased';
  },

  /** Prefiks kunci tekstur frame animasi untuk skin aktif ('' = default) */
  framePrefix(id = this.getEquipped()) {
    return id === 'default' ? '' : 'skin_' + id + '_';
  }
};

export default SkinManager;
