import Phaser from 'phaser';
import BootScene from './scenes/BootScene.js';
import TitleScene from './scenes/TitleScene.js';
import StoryScene from './scenes/StoryScene.js';
import InstructionsScene from './scenes/InstructionsScene.js';
import GameScene from './scenes/GameScene.js';
import AudioSettingsScene from './scenes/AudioSettingsScene.js';
import EndingScene from './scenes/EndingScene.js';
import PauseMenuScene from './scenes/PauseMenuScene.js';
import LevelEditorScene from './scenes/LevelEditorScene.js';
import SkinStoreScene from './scenes/SkinStoreScene.js';
import LevelSelectScene from './scenes/LevelSelectScene.js';

const compactTouch = typeof window !== 'undefined' && (window.matchMedia('(pointer: coarse)').matches || new URLSearchParams(window.location.search).has('touch'));
export const GameConfig = {
  type: Phaser.AUTO,
  width: 960,
  height: 540,
  parent: 'game-container',
  backgroundColor: '#0f171e', // Nuansa malam berkabut / misteri
  scale: {
    mode: compactTouch ? Phaser.Scale.FIT : Phaser.Scale.RESIZE,
    autoCenter: compactTouch ? Phaser.Scale.CENTER_BOTH : Phaser.Scale.NO_CENTER,
    width: compactTouch ? 960 : (typeof window !== 'undefined') ? window.innerWidth : 960,
    height: compactTouch ? 540 : (typeof window !== 'undefined') ? window.innerHeight : 540,
    expandParent: true
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 950 },
      debug: false
    }
  },
  // Audio eksplisit: tanpa ini Phaser memakai default pauseOnBlur=true,
  // yang membungkam seluruh suara saat jendela game kehilangan fokus —
  // fatal saat demo (klik editor/DevTools sekali, game jadi bisu)
  audio: {
    pauseOnBlur: false,
    disableWebAudio: false
  },
  scene: [
    BootScene,        // pemuatan aset
    TitleScene,       // menu utama
    StoryScene,       // intro cerita
    InstructionsScene,// petunjuk / bantuan
    EndingScene,      // cerita penutup
    LevelSelectScene, // pilih level & rating bintang
    LevelEditorScene, // editor level (dev)
    GameScene,        // gameplay inti
    PauseMenuScene,   // overlay: menu jeda
    SkinStoreScene,   // toko skin (beli dengan koin)
    AudioSettingsScene// overlay: modal suara (paling atas)
  ]
};
