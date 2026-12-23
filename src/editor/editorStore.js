import { gaps } from "../world/Geometry.js";
import { storage } from "../core/Storage.js";
import { validateLevel, assertValidLevel } from "../data/LevelValidator.js";
// ============================================================
// FILE: src/editor/editorStore.js
// Penyimpanan & akses konfigurasi level untuk Level Editor.
// - Menyimpan override level user di localStorage (khusus mode uji editor)
// - Export / import JSON
// - Generator kode src/config/levels.js agar bisa di-hardcode permanen
// ============================================================
import { LEVEL_CONFIGS, CHASM_DEFAULT_TYPES } from "../config/levels.js";

// v2: dunia diperluas ke 4860px — override lama (dunia 3240px) tidak dipakai lagi
const STORAGE_KEY = 'kkn_level_overrides_v2';

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export const EditorStore = {
  /** Seluruh level default dari kode */
  DEFAULTS: LEVEL_CONFIGS,

  /** Cache override user (level -> patch konfigurasi) */
  cache: {},

  /** Muat ulang cache dari localStorage */
  refreshCache() {
    try {
      const raw = storage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      this.cache = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (e) {
      this.cache = {};
      console.warn('EditorStore: gagal membaca localStorage', e);
    }
  },

  /**
   * Ambil level efektif (default + override user).
   * Jika grounds/chasms di-override, chasms diturunkan otomatis
   * dari celah antar segmen tanah agar konsisten.
   */
  getLevel(levelNum) {
    this.refreshCache();
    const num = Number(levelNum) || 1;
    const base = deepClone(LEVEL_CONFIGS[num] || LEVEL_CONFIGS[1]);
    // Custom editor levels have no lever. Include a real crossing in the
    // starting layout, which the author can move or remove like any ledge.
    const pit=base.chasms[base.exploration.crossing];
    base.platforms.push({x:(pit.left+pit.right)/2,y:pit.leftY+9,w:pit.right-pit.left,h:18});
    delete base.exploration; // Authored secrets cannot follow arbitrary layout overrides.
    const ovr = this.cache[num];
    if (!ovr) return base;
    if (typeof ovr !== 'object' || Array.isArray(ovr)) return base;
    const merged = { ...base, ...ovr };
    delete merged.exploration;
    if (validateLevel(merged).length) return base;
    if (ovr.grounds) {
      merged.chasms = this.deriveChasms(merged.grounds, num);
    }
    return merged;
  },

  /**
   * Turunkan daftar chasms dari celah antar segmen grounds.
   * Dipakai agar game tetap mereNDER tepian jurang secara natural
   * walau user menggeser-geser tanah di editor.
   */
  deriveChasms(grounds, levelNum) {
    return gaps(grounds,CHASM_DEFAULT_TYPES[levelNum] || 'bridge_collapse');

  },

  /** Simpan patch override untuk satu level, lalu persist ke localStorage */
  saveLevel(levelNum, configPatch) {
    this.refreshCache();
    const num = Number(levelNum) || 1;
    const existing = this.cache[num] || {};
    this.cache[num] = { ...existing, ...configPatch };
    this.persist();
  },

  /** Reset satu level ke konfigurasi default kode */
  resetLevel(levelNum) {
    this.refreshCache();
    delete this.cache[Number(levelNum) || 1];
    this.persist();
  },

  /** Reset SEMUA level ke default */
  resetAll() {
    storage.removeItem(STORAGE_KEY);
    this.cache = {};
  },

  /** Apakah ada override tersimpan */
  hasOverrides() {
    this.refreshCache();
    return Object.keys(this.cache).length > 0;
  },

  /** Kembalikan override mentah (untuk debug / export) */
  getRawOverrides() {
    this.refreshCache();
    return deepClone(this.cache);
  },

  /** Persist cache ke localStorage */
  persist() {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(this.cache));
    } catch (e) {
      console.warn('EditorStore: gagal menyimpan ke localStorage', e);
    }
  },

  /** Export seluruh level efektif sebagai string JSON */
  exportJSON() {
    const all = {
      1: this.getLevel(1),
      2: this.getLevel(2),
      3: this.getLevel(3)
    };
    return JSON.stringify(all, null, 2);
  },

  /**
   * Import JSON berisi object level {1:{...},2:{...},3:{...}}.
   * Nilai tiap level akan menjadi override penuh (merged ke default).
   */
  importJSON(text) {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Format level tidak valid');
    this.refreshCache();
    const next = deepClone(this.cache);
    [1, 2, 3].forEach(n => {
      if (Object.hasOwn(parsed, n)) {
        if (!parsed[n] || typeof parsed[n] !== 'object' || Array.isArray(parsed[n])) throw new Error(`Level ${n} bukan objek`);
        const patch = { ...next[n], ...parsed[n] };
        assertValidLevel({ ...LEVEL_CONFIGS[n], ...patch });
        next[n] = patch;
      }
    });
    this.cache = next;
    this.persist();
  },

  /**
   * Generate isi file src/config/levels.js dari level efektif.
   * Hasilnya bisa disalin-tempel ke project agar perubahan
   * editor menjadi permanen di kode (tanpa localStorage).
   */
  generateLevelsCode() {
    const fmtPt = p => `{ x: ${p.x}, y: ${p.y} }`;
    const fmtSeg = g => `      { start: ${g.start}, end: ${g.end}, y: ${g.y} }`;
    const fmtPlat = p => `      { x: ${p.x}, y: ${p.y}, w: ${p.w}, h: ${p.h} }`;
    const fmtGhost = g => `      { x: ${g.x}, y: ${g.y}, patrol: ${g.patrol}, speed: ${g.speed} }`;
    const fmtChasm = c =>
      `      { left: ${c.left}, right: ${c.right}, leftY: ${c.leftY}, rightY: ${c.rightY}, type: '${c.type || ''}' }`;

    const lvlBlock = n => {
      const L = this.getLevel(n);
      return `  ${n}: {
    title: '${L.title}',
    bgKey: '${L.bgKey}',
    description: '${L.description}',
    ambientColor: ${L.ambientColor},
    groundY: ${L.groundY},
    spawnPoint: ${fmtPt(L.spawnPoint)},
    grounds: [
${L.grounds.map(fmtSeg).join(',\n')}
    ],
    chasms: [
${(L.chasms || []).map(fmtChasm).join(',\n')}
    ],
    platforms: [
${L.platforms.map(fmtPlat).join(',\n')}
    ],
    ghosts: [
${L.ghosts.map(fmtGhost).join(',\n')}
    ],
    coins: [
${L.coins.map(fmtPt).join(',\n')}
    ],
    jamus: [
${L.jamus.map(fmtPt).join(',\n')}
    ],
    goalX: ${L.goalX},
    goalY: ${L.goalY},
    checkpoints: [
${(L.checkpoints || []).map(fmtPt).join(',\n')}
    ]
  }`;
    };

    return `// ============================================================
// FILE: src/config/levels.js  (DIGENERASI OLEH LEVEL EDITOR)
// Diperbarui otomatis — hindari edit manual setelah generate.
// ============================================================

export const CHASM_DEFAULT_TYPES = {
  1: 'bridge_collapse',
  2: 'cliff_fracture',
  3: 'temple_ruin'
};

export const LEVEL_CONFIGS = {
${lvlBlock(1)},
${lvlBlock(2)},
${lvlBlock(3)}
};
`;
  }
};
