import {writeLocation,readLocation} from "kkn:src/world/AreaManager.js";
import { storage } from "kkn:src/core/Storage.js";
import { SAVE_SCHEMA, SLOT_IDS, LEVEL_IDS, validSlot } from "kkn:src/core/GameRules.js";
import { sanitizeSnapshot } from "kkn:src/core/WorldState.js";
export const SLOT_KEY = 'kkn_active_slot_v2';
export const LEGACY_KEY = 'kkn_save_progress_v1';
export const MIGRATION_KEY = 'kkn_save_migrated_v2';
const versionKey = (v,slot) => 'kkn_save_slot_v'+v+'_'+validSlot(slot);
const importedKey = (slot,version=SAVE_SCHEMA) => 'kkn_imported_v'+version+'_'+validSlot(slot);
export const slotKey = slot => versionKey(SAVE_SCHEMA,slot);
const completedLevels = v => Array.isArray(v) ? [...new Set(v.filter(x => LEVEL_IDS.includes(x)))] : [];
export class SaveRepository {
  constructor(store = storage, clock = () => Date.now()) { this.store = store; this.clock = clock; }
  get activeSlot() { return validSlot(Number(this.store.getItem(SLOT_KEY))); }
  select(slot) { slot = validSlot(slot); this.store.setItem(SLOT_KEY, slot); return slot; }
  migrateLegacy() {
    if (this.store.getItem(MIGRATION_KEY)) return;
    const legacy = this.store.readJSON(LEGACY_KEY);
    // Old save conflated current score and completed score. Preserve level, not ambiguous points.
    if (!this.store.getItem(slotKey(1)) && ![2,3,4,5,6,7].some(v=>this.store.getItem(versionKey(v,1))||this.store.getItem(importedKey(1,v))) && legacy && LEVEL_IDS.includes(legacy.level)) {
      this.write(1, { level: legacy.level, lives: 3 }, legacy.completed, { migrated: true, savedAt: legacy.savedAt });
    }
    this.store.setItem(MIGRATION_KEY, '1');
  }
  load(slot = this.activeSlot) {
    this.migrateLegacy();
    if (!this.store.getItem(importedKey(slot))) {
      if (!this.store.getItem(slotKey(slot))) {
        for (const version of [7,6,5,4,3,2]) {
          const previous=this.store.readJSON(versionKey(version,slot));
          if(previous?.schema===version && LEVEL_IDS.includes(previous.level)){
            this.write(slot,readLocation(previous),previous.completed,{migrated:true,savedAt:previous.savedAt});
            break;
          }
          // A prior import followed by clearing a slot is a deliberate deletion.
          if(this.store.getItem(importedKey(slot,version)))break;
        }
      }
      this.store.setItem(importedKey(slot),'1');
    }
    const data = this.store.readJSON(slotKey(slot));
    if (!data || data.schema !== SAVE_SCHEMA || !LEVEL_IDS.includes(data.level)) return null;
    return { ...sanitizeSnapshot(readLocation(data)), schema: SAVE_SCHEMA, completed: completedLevels(data.completed),
      savedAt: Number.isFinite(data.savedAt) ? data.savedAt : 0, migrated: data.migrated === true };
  }
  write(slot, snapshot, completed = [], options = {}) {
    const data = { ...sanitizeSnapshot(snapshot), schema: SAVE_SCHEMA, completed: completedLevels(completed),
      savedAt: Number.isFinite(options.savedAt) ? options.savedAt : this.clock(), migrated: options.migrated === true };
    data.location=writeLocation(data);
    this.store.writeJSON(slotKey(slot), data);
    this.store.setItem(importedKey(slot),'1');
    return data;
  }
  clear(slot = this.activeSlot) { this.migrateLegacy(); this.store.setItem(importedKey(slot),'1'); this.store.removeItem(slotKey(slot)); }
  list() { return SLOT_IDS.map(slot => ({ slot, save: this.load(slot) })); }
}
export const saveRepository = new SaveRepository();
