import {readTrial} from "../encounters/Trials.js";
import { cleanSurvival, restartChapter } from "../survival/Supplies.js";
import { cleanStory } from "../story/Signal.js";
import { asInt, validLevel } from "./GameRules.js";
import { EventBus, EVENTS } from "./EventBus.js";
const kinds = ['coins', 'jamus', 'ghosts', 'checkpoints'];
const ids = values => Array.isArray(values) ? [...new Set(values.filter(v => Number.isInteger(v) && v >= 0))] : [];
/** Plain serializable world state; Phaser objects never enter this module. */
export function sanitizeSnapshot(input = {}) {
  const raw = input && typeof input === 'object' ? input : {};
  const levelStartScore = asInt(raw.levelStartScore);
  const result = {
    survival:cleanSurvival(raw.survival,validLevel(raw.level)),
    story:cleanStory(raw.story,validLevel(raw.level)),
    earnedJamus:ids(raw.earnedJamus??raw.jamus),earnedGhosts:ids(raw.earnedGhosts??raw.ghosts),
    level: validLevel(raw.level), levelStartScore,
    score: Math.max(levelStartScore, asInt(raw.score, levelStartScore)),
    deaths: asInt(raw.deaths), lives: asInt(raw.lives, 3, 1, 5),
    checkpoint: Number.isInteger(raw.checkpoint) && raw.checkpoint >= 0 ? raw.checkpoint : null,
    archive: Object.fromEntries([1,2,3].filter(i=>i<validLevel(raw.level)&&Array.isArray(raw.archive?.[i])).map(i=>[i,ids(raw.archive[i]).filter(n=>n<3)])),
    pages: ids(raw.pages).filter(n=>n<3), zones: ids(raw.zones).filter(n=>n<6),
    relays: asInt(raw.relays,0,0,3),
    bridgeOpen: raw.bridgeOpen===true, secret:raw.secret===true,
    coins: ids(raw.coins), jamus: ids(raw.jamus), ghosts: ids(raw.ghosts), checkpoints: ids(raw.checkpoints)
  };
  result.trial=readTrial(raw.trial,result.level,result.relays);
  if (result.checkpoint !== null && !result.checkpoints.includes(result.checkpoint)) result.checkpoints.push(result.checkpoint);
  return result;
}
export function fitSnapshot(input, config) {
  const result = sanitizeSnapshot(input);
  for (const kind of kinds) result[kind] = result[kind].filter(id => id < (config[kind]?.length ?? 0));
  for (const [paid,kind] of [['earnedJamus','jamus'],['earnedGhosts','ghosts']]) {
    result[paid]=ids([...result[paid],...result[kind]]).filter(id=>id<(config[kind]?.length??0));
  }
  if (result.checkpoint !== null && !result.checkpoints.includes(result.checkpoint)) result.checkpoint = null;
  // Earlier builds allowed jumping over the bridge. Preserve earned flags,
  // including saves made after taking the shortcut back to the shop.
  const crossing=config.exploration?.crossing,far=config.chasms?.[crossing]?.right;
  if(far!=null && (result.relays>0 || result.checkpoints.some(id=>config.checkpoints[id].x>=far))) result.bridgeOpen=true;
  if(!config.exploration){ result.trial=null;result.relays=0; result.pages=[]; result.zones=[]; result.bridgeOpen=false;result.secret=false; }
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
    if (!['coins', 'jamus', 'ghosts', 'pages', 'zones'].includes(kind) || !Number.isInteger(id) || id < 0 || this.state[kind].includes(id)) return false;
    this.state[kind].push(id);
    this.bus.emit(kind === 'ghosts' ? EVENTS.DEFEAT : EVENTS.COLLECT, { kind, id });
    return true;
  }
  openBridge() {
    if(this.state.bridgeOpen)return false;
    this.state.bridgeOpen=true;
    this.bus.emit(EVENTS.COLLECT,{kind:'bridge',id:0});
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
      score: this.state.levelStartScore, survival:restartChapter(this.state.survival),archive:this.state.archive, story:this.state.story, lives, deaths: keepDeaths ? this.state.deaths : 0 });
    this.bus.emit(EVENTS.RESET, this.snapshot());
  }
}
