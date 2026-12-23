import JelajahScene from "./scenes/JelajahScene.js";
import WarungScene from "./scenes/WarungScene.js";
import KasirScene from "./scenes/KasirScene.js";
import PreferencesScene from "./scenes/PreferencesScene.js";
import CallScene from "./scenes/CallScene.js";
import TrialScene from "./scenes/TrialScene.js";
import TrialSelect from "./scenes/TrialSelect.js";
import SealScene from "./scenes/SealScene.js";
import ArchiveScene from "./scenes/ArchiveScene.js";
import CaseScene from "./scenes/CaseScene.js";
import PackScene from "./scenes/PackScene.js";
import RadioScene from "./scenes/RadioScene.js";
import Phaser from "../vendor/phaser-adapter.js";
import BootScene from "./scenes/BootScene.js";
import TitleScene from "./scenes/TitleScene.js";
import StoryScene from "./scenes/StoryScene.js";
import InstructionsScene from "./scenes/InstructionsScene.js";
import SecretRoom from "./scenes/SecretRoom.js";
import RouteMap from "./scenes/RouteMap.js";
import GameScene from "./scenes/GameScene.js";
import AudioSettingsScene from "./scenes/AudioSettingsScene.js";
import EndingScene from "./scenes/EndingScene.js";
import PauseMenuScene from "./scenes/PauseMenuScene.js";
import LevelEditorScene from "./scenes/LevelEditorScene.js";
import SkinStoreScene from "./scenes/SkinStoreScene.js";
import LevelSelectScene from "./scenes/LevelSelectScene.js";

import {prefs,qualityModes,QualityMonitor} from "./ui/Preferences.js";
import { VIEW } from "./world/Geometry.js";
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
    WarungScene, KasirScene, JelajahScene,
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

// Scale only the drawing buffer. All input, camera and physics use 960 × 540.
const params=new URLSearchParams(window.location.search);
if(params.get('canvas')==='1')GameConfig.type=Phaser.CANVAS;
const scaleByMode={low:1,hd:4/3,full:2};
const factory=Phaser.GameObjects.GameObjectFactory.prototype;
const makeText=factory.text;
factory.text=function(x,y,value,style){
  // Keep text sharp across live changes without recreating scene objects.
  return makeText.call(this,x,y,value,{resolution:2,...style});
};
GameConfig.callbacks={postBoot(game){
  const r=game.renderer,canvas=game.canvas,monitor=new QualityMonitor();
  const preset=params.get('quality');
  let mode=qualityModes.includes(preset)?preset:prefs.quality;
  let chosen=mode,ratio=1,width=VIEW.width,height=VIEW.height,prior=0;
  // The logical canvas, physics, camera and pointer coords remain 960 by 540.
  function resize(){
    if(canvas.width!==width)canvas.width=width;
    if(canvas.height!==height)canvas.height=height;
    if(r.gl){
      r.gl.viewport(0,0,width,height);
      r.gl.scissor(0,0,width,height);
    }
  }
  function apply(value){
    chosen=value;
    ratio=scaleByMode[chosen];
    width=Math.round(VIEW.width*ratio);height=Math.round(VIEW.height*ratio);
    prior=0;monitor.reset();
    resize();
  }
  function choose(next){
    mode=next;
    const small=window.innerWidth<960||window.innerHeight<520;
    apply(mode==='auto'?(!r.gl||small?'low':'hd'):mode);
  }
  game.picture={
    select:choose,
    get mode(){return mode},get actual(){return chosen},
    get light(){return chosen==='low'}
  };
  choose(mode);
  game.scale.on('resize',resize);
  if(r.gl){
    // Phaser resets its viewport at the start of a WebGL frame.
    r.on('prerender',resize);
  }else{
    const ctx=canvas.getContext('2d'),set=ctx.setTransform.bind(ctx);
    ctx.setTransform=function(a,b,c,d,e,f){
      if(typeof a==='object')return set(a.a*ratio,a.b*ratio,a.c*ratio,a.d*ratio,a.e*ratio,a.f*ratio);
      return set(a*ratio,b*ratio,c*ratio,d*ratio,e*ratio,f*ratio);
    };
    ctx.imageSmoothingEnabled=true;
  }
  game.events.on('prestep',time=>{
    if(mode!=='auto'||chosen==='low')return;
    if(document.hidden||!['GameScene','JelajahScene','TrialScene'].some(k=>game.scene.isActive(k))){
      prior=0;monitor.reset();return;
    }
    const dt=time-prior;
    if(prior&&monitor.sample(dt))apply('low');
    else prior=time;
  });
}};
