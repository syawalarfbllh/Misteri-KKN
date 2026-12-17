import { mountShell } from "kkn:src/ui/MobileShell.js";
import Phaser from "kkn:vendor/phaser-adapter.js";
import { GameConfig } from "kkn:src/config.js";

// Inisialisasi game Phaser secara aman (langsung berjalan meski DOM sudah siap)
function initGame() {
  if (window.__PHASER_GAME__) return;
  const game = new Phaser.Game(GameConfig);
  window.__PHASER_GAME__ = game;
  mountShell(game);
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}
