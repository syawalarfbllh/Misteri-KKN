/** Synchronous, scoped event dispatcher. unsubscribe is idempotent. */
export class EventBus {
  #listeners = new Map();
  on(type, handler) {
    if (typeof handler !== 'function') throw new TypeError('Handler must be a function');
    const listeners = this.#listeners.get(type) ?? new Set();
    listeners.add(handler);
    this.#listeners.set(type, listeners);
    return () => {
      listeners.delete(handler);
      if (!listeners.size && this.#listeners.get(type) === listeners) this.#listeners.delete(type);
    };
  }
  emit(type, payload) {
    for (const handler of [...(this.#listeners.get(type) ?? [])]) handler(payload);
  }
  clear() { this.#listeners.clear(); }
}
export const EVENTS = Object.freeze({
  PACK:'pack:change', SPIRIT:'spirit:state', CUE:'horror:cue', LURE:'player:lure', HIT:'player:hit',
  QUEST:'story:choice', LOOP:'story:loop', AREA:'area:enter',
  SESSION_START: 'session:start', CHECKPOINT: 'world:checkpoint',
  COLLECT: 'world:collect', DEFEAT: 'world:enemy-defeated',
  RESET: 'world:reset', COMPLETE: 'session:complete', SAVE: 'save:write'
});
