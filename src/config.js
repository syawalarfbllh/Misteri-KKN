import TrialScene from "kkn:src/scenes/TrialScene.js";
import TrialSelect from "kkn:src/scenes/TrialSelect.js";
import SealScene from "kkn:src/scenes/SealScene.js";
import ArchiveScene from "kkn:src/scenes/ArchiveScene.js";
import CaseScene from "kkn:src/scenes/CaseScene.js";
import PackScene from "kkn:src/scenes/PackScene.js";
import RadioScene from "kkn:src/scenes/RadioScene.js";
import Phaser from "kkn:vendor/phaser-adapter.js";
import BootScene from "kkn:src/scenes/BootScene.js";
import TitleScene from "kkn:src/scenes/TitleScene.js";
import StoryScene from "kkn:src/scenes/StoryScene.js";
import InstructionsScene from "kkn:src/scenes/InstructionsScene.js";
import SecretRoom from "kkn:src/scenes/SecretRoom.js";
import RouteMap from "kkn:src/scenes/RouteMap.js";
import GameScene from "kkn:src/scenes/GameScene.js";
import AudioSettingsScene from "kkn:src/scenes/AudioSettingsScene.js";
import EndingScene from "kkn:src/scenes/EndingScene.js";
import PauseMenuScene from "kkn:src/scenes/PauseMenuScene.js";
import LevelEditorScene from "kkn:src/scenes/LevelEditorScene.js";
import SkinStoreScene from "kkn:src/scenes/SkinStoreScene.js";
import LevelSelectScene from "kkn:src/scenes/LevelSelectScene.js";

import { VIEW } from "kkn:src/world/Geometry.js";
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
    AudioSettingsScene// overlay: modal suara (paling atas)
  ]
};
