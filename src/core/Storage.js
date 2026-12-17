/** Browser storage with safe in-memory fallback; no access to window at import time. */
export class SafeStorage {
  constructor(provider = () => globalThis.localStorage) {
    this.provider = provider;
    this.fallback = new Map();
    this.persistent = true;
  }
  getItem(key) {
    if (!this.persistent) return this.fallback.get(key) ?? null;
    try {
      const value = this.provider().getItem(key);
      if (value !== null) this.fallback.set(key, value);
      else this.fallback.delete(key);
      return value;
    } catch { this.persistent = false; return this.fallback.get(key) ?? null; }
  }
  setItem(key, value) {
    this.fallback.set(key, String(value));
    if (this.persistent) {
      try { this.provider().setItem(key, String(value)); }
      catch { this.persistent = false; }
    }
    return this.persistent;
  }
  removeItem(key) {
    this.fallback.delete(key);
    if (this.persistent) {
      try { this.provider().removeItem(key); }
      catch { this.persistent = false; }
    }
    return this.persistent;
  }
  readJSON(key, fallback = null) {
    try { return JSON.parse(this.getItem(key)) ?? fallback; } catch { return fallback; }
  }
  writeJSON(key, data) { return this.setItem(key, JSON.stringify(data)); }
}
export const storage = new SafeStorage();
