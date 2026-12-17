export const BUILD_VERSION = '0.2.0-core-gameplay';
export const SAVE_SCHEMA = 2;
export const LEVEL_IDS = Object.freeze([1, 2, 3]);
export const SLOT_IDS = Object.freeze([1, 2, 3]);
export const GAME_MODES = Object.freeze({ CAMPAIGN: 'campaign', PRACTICE: 'practice', EDITOR: 'editor' });
export const asInt = (v, fallback = 0, min = 0, max = Number.MAX_SAFE_INTEGER) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.floor(v))) : fallback;
export const validLevel = v => LEVEL_IDS.includes(v) ? v : 1;
export const validSlot = v => SLOT_IDS.includes(v) ? v : 1;
export const validMode = v => Object.values(GAME_MODES).includes(v) ? v : GAME_MODES.CAMPAIGN;
export const canSaveCampaign = mode => mode === GAME_MODES.CAMPAIGN;
export const canEarnRewards = mode => mode === GAME_MODES.CAMPAIGN || mode === GAME_MODES.PRACTICE;
export const WORLD_BOUNDS = Object.freeze({ width: 4860, height: 540 });
