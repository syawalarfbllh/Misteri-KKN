import { asInt, validLevel } from './GameRules.js';
import { EventBus, EVENTS } from './EventBus.js';
const kinds = ['coins', 'jamus', 'ghosts', 'checkpoints'];
const ids = values => Array.isArray(values) ? [...new Set(values.filter(v => Number.isInteger(v) && v >= 0))] : [];
/** Plain serializable world state; Phaser objects never enter this module. */
export function sanitizeSnapshot(input = {}) {
  const raw = input && typeof input === 'object' ? input : {};
  const levelStartScore = asInt(raw.levelStartScore);
  const result = {
    level: validLevel(raw.level), levelStartScore,
    score: Math.max(levelStartScore, asInt(raw.score, levelStartScore)),
    deaths: asInt(raw.deaths), lives: asInt(raw.lives, 3, 1, 5),
    checkpoint: Number.isInteger(raw.checkpoint) && raw.checkpoint >= 0 ? raw.checkpoint : null,
    coins: ids(raw.coins), jamus: ids(raw.jamus), ghosts: ids(raw.ghosts), checkpoints: ids(raw.checkpoints)
  };
  if (result.checkpoint !== null && !result.checkpoints.includes(result.checkpoint)) result.checkpoints.push(result.checkpoint);
  return result;
}
export function fitSnapshot(input, config) {
  const result = sanitizeSnapshot(input);
  for (const kind of kinds) result[kind] = result[kind].filter(id => id < (config[kind]?.length ?? 0));
  if (result.checkpoint !== null && !result.checkpoints.includes(result.checkpoint)) result.checkpoint = null;
  return result;
}
export class WorldState {
  constructor(input, bus = new EventBus()) { this.bus = bus; this.state = sanitizeSnapshot(input); }
  snapshot() { return sanitizeSnapshot(this.state); }
  updateVitals({ score, lives, deaths }) {
    this.state.score = Math.max(this.state.levelStartScore, asInt(score, this.state.score));
    this.state.lives = asInt(lives, this.state.lives, 1, 5);
    this.state.deaths = asInt(deaths, this.state.deaths);
  }
  collect(kind, id) {
    if (!['coins', 'jamus', 'ghosts'].includes(kind) || !Number.isInteger(id) || id < 0 || this.state[kind].includes(id)) return false;
    this.state[kind].push(id);
    this.bus.emit(kind === 'ghosts' ? EVENTS.DEFEAT : EVENTS.COLLECT, { kind, id });
    return true;
  }
  reachCheckpoint(id) {
    if (!Number.isInteger(id) || id < 0) return false;
    if (this.state.checkpoint === id) return false;
    if (!this.state.checkpoints.includes(id)) this.state.checkpoints.push(id);
    this.state.checkpoint = id;
    this.bus.emit(EVENTS.CHECKPOINT, { id });
    return true;
  }
  reset(lives, keepDeaths = false) {
    this.state = sanitizeSnapshot({ level: this.state.level, levelStartScore: this.state.levelStartScore,
      score: this.state.levelStartScore, lives, deaths: keepDeaths ? this.state.deaths : 0 });
    this.bus.emit(EVENTS.RESET, this.snapshot());
  }
}
