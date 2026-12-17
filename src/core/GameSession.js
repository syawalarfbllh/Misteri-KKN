import { nextChapter } from "kkn:src/survival/Supplies.js";
import { EventBus, EVENTS } from "kkn:src/core/EventBus.js";
import { DebugTrace } from "kkn:src/core/DebugTrace.js";
import { WorldState, fitSnapshot } from "kkn:src/core/WorldState.js";
import { GAME_MODES, validMode, validLevel, validSlot, canSaveCampaign, canEarnRewards, asInt } from "kkn:src/core/GameRules.js";
import { saveRepository } from "kkn:src/systems/SaveRepository.js";
export class GameSession {
  constructor(data = {}, config, lives, repository = saveRepository) {
    this.repository = repository;
    this.mode = validMode(data.mode);
    this.slot = validSlot(data.slot ?? repository.activeSlot);
    this.level = validLevel(data.level);
    this.bus = new EventBus();
    this.trace = new DebugTrace(this.bus, this.mode === GAME_MODES.EDITOR || data.debug === true);
    const restored = this.mode === GAME_MODES.CAMPAIGN && data.resume?.level === this.level ? data.resume : null;
    const score = asInt(data.score);
    this.world = new WorldState(fitSnapshot(restored ?? { level: this.level, levelStartScore: score, score, lives, survival:this.mode===GAME_MODES.CAMPAIGN?data.survival:null, story:this.mode===GAME_MODES.CAMPAIGN?data.story:null, archive:this.mode===GAME_MODES.CAMPAIGN?data.archive:{} }, config), this.bus);
    this.completedLevels = this.mode === GAME_MODES.CAMPAIGN ? (restored?.completed ?? repository.load(this.slot)?.completed ?? []) : [];
    this.finished = false;
    this.bus.emit(EVENTS.SESSION_START, { level: this.level, mode: this.mode, slot: this.slot });
  }
  get allowsRewards() { return canEarnRewards(this.mode); }
  save() {
    if (!canSaveCampaign(this.mode) || this.finished) return null;
    const saved = this.repository.write(this.slot, this.world.snapshot(), this.completedLevels);
    this.bus.emit(EVENTS.SAVE, { slot: this.slot, saved });
    return saved;
  }
  complete(nextLives) {
    if (this.finished) return false;
    this.finished = true;
    if (canSaveCampaign(this.mode)) {
      const completed = [...this.completedLevels, this.level];
      if (this.level >= 3) this.repository.clear(this.slot);
      else this.repository.write(this.slot, { level: this.level + 1, levelStartScore: this.world.state.score,
        score: this.world.state.score, archive:this.archive(), survival:nextChapter(this.world.state.survival), story:this.world.snapshot().story, lives: nextLives }, completed);
    }
    this.bus.emit(EVENTS.COMPLETE, { mode: this.mode, level: this.level });
    return true;
  }
  archive(){
    const {archive,pages}=this.world.snapshot();
    return {...archive,[this.level]:pages};
  }
  nextData(target, score) {
    // Replaying a completed level is practice; never roll campaign progress backwards.
    const mode = this.finished && target === this.level && this.mode === GAME_MODES.CAMPAIGN ? GAME_MODES.PRACTICE : this.mode;
    return { level: validLevel(target), score: asInt(score), mode, slot: this.slot, survival:mode===GAME_MODES.CAMPAIGN?nextChapter(this.world.state.survival):null, story:mode===GAME_MODES.CAMPAIGN?this.world.snapshot().story:null, archive: mode===GAME_MODES.CAMPAIGN?this.archive():{} };
  }
  dispose() { this.trace.dispose(); this.bus.clear(); }
}
