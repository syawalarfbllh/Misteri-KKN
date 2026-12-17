import PreferencesScene from './scenes/PreferencesScene.js';
import CallScene from './scenes/CallScene.js';
import TrialScene from './scenes/TrialScene.js';
import TrialSelect from './scenes/TrialSelect.js';
import SealScene from './scenes/SealScene.js';
import ArchiveScene from './scenes/ArchiveScene.js';
import CaseScene from './scenes/CaseScene.js';
import PackScene from './scenes/PackScene.js';
import RadioScene from './scenes/RadioScene.js';
import Phaser from 'phaser';
import BootScene from './scenes/BootScene.js';
import TitleScene from './scenes/TitleScene.js';
import StoryScene from './scenes/StoryScene.js';
import InstructionsScene from './scenes/InstructionsScene.js';
import SecretRoom from './scenes/SecretRoom.js';
import RouteMap from './scenes/RouteMap.js';
import GameScene from './scenes/GameScene.js';
import AudioSettingsScene from './scenes/AudioSettingsScene.js';
import EndingScene from './scenes/EndingScene.js';
import PauseMenuScene from './scenes/PauseMenuScene.js';
import LevelEditorScene from './scenes/LevelEditorScene.js';
import SkinStoreScene from './scenes/SkinStoreScene.js';
import LevelSelectScene from './scenes/LevelSelectScene.js';

import { VIEW } from './world/Geometry.js';
export const GameConfig = {
  type: Phaser.AUTO,
  width: VIEW.width,
  height: VIEW.height,
  parent: 'game-container',
  backgroundColor: '#0f171e', // Nuansa malam berkabut / misteri
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: VIEW.width,
    height: VIEW.height,
    expandParent: false
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 950 },
      debug: false
    }
  },
  // Stream BGM with one HTMLAudioElement. The effects use a shared Web Audio context.
  audio: { noAudio:true },
  scene: [
    BootScene,        // pemuatan aset
    TitleScene,       // menu utama
    StoryScene,       // intro cerita
    InstructionsScene,// petunjuk / bantuan
    EndingScene,      // cerita penutup
    LevelSelectScene, // pilih level & rating bintang
    LevelEditorScene, // editor level (dev)
    TrialSelect,
    TrialScene,
    CallScene,
    SealScene,
    SecretRoom,
    RadioScene,
    CaseScene,
    ArchiveScene,
    PackScene,
    RouteMap,
    GameScene,        // gameplay inti
    PauseMenuScene,   // overlay: menu jeda
    SkinStoreScene,   // toko skin (beli dengan koin)
    PreferencesScene,
    AudioSettingsScene// overlay: modal suara (paling atas)
  ]
};
