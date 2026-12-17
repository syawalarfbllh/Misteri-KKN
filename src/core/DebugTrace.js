import { EVENTS } from "kkn:src/core/EventBus.js";
/** Small bounded trace for QA; only active when explicitly enabled. */
export class DebugTrace {
  constructor(bus, enabled = false, limit = 80) {
    this.enabled = enabled;
    this.entries = [];
    this.unsubscribers = enabled ? Object.values(EVENTS).map(type => bus.on(type, payload => {
      this.entries.push({ type, payload: structuredClone(payload), at: Date.now() });
      if (this.entries.length > limit) this.entries.shift();
    })) : [];
  }
  snapshot() { return structuredClone(this.entries); }
  dispose() { for (const off of this.unsubscribers) off(); this.unsubscribers = []; }
}
