// Node 24. Runs the bundled Phaser without a browser. Stub DOM, memory storage, no audio.
const {createCanvas,CanvasElement,Image,ImageData,DOMMatrix,Path2D,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs'),{registerHooks}=require('node:module'),{pathToFileURL,fileURLToPath}=require('node:url');
const base=pathToFileURL(process.cwd()+'/').href;
registerHooks({resolve(specifier,context,next){if(specifier==='phaser')return {shortCircuit:true,url:base+'vendor/phaser-adapter.js'};return next(specifier,context)}});
const none=()=>{},tick=1000/60;
function element(tag){
 const el=tag==='canvas'?createCanvas(960,540):{};
 Object.assign(el,{nodeType:1,tagName:tag.toUpperCase(),style:{},addEventListener:none,removeEventListener:none,setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},removeAttribute:none,remove(){this.parentNode=null},appendChild(a){a.parentNode=this;return a},removeChild(a){a.parentNode=null},getBoundingClientRect(){return {width:960,height:540,top:0,left:0,right:960,bottom:540}},clientWidth:960,clientHeight:540,focus:none,blur:none,canPlayType:()=>''});
 return el;
}
const body=element('body'),root=element('html'),parent=element('div');body.appendChild(parent);
const doc={documentElement:root,body,createElement:element,readyState:'complete',hidden:false,addEventListener:none,removeEventListener:none,getElementById:()=>parent,hasFocus:()=>true,getElementsByTagName:()=>[body],location:{href:'http://localhost',search:process.env.TOUCH?'?touch=1':''}};
const win=globalThis,cache=new Map();
Object.assign(win,{window:win,self:win,top:win,document:doc,location:doc.location,screen:{width:960,height:540,orientation:{type:'landscape-primary'}},innerWidth:960,innerHeight:540,devicePixelRatio:1,matchMedia:()=>({matches:false,addListener:none}),addEventListener:none,removeEventListener:none,Image,ImageData,HTMLCanvasElement:CanvasElement,HTMLVideoElement:class{},HTMLImageElement:Image,CanvasRenderingContext2D:createCanvas(10,10).getContext('2d').constructor,DOMMatrix,Path2D,Element:class{},requestAnimationFrame:()=>1,cancelAnimationFrame:none,focus:none,localStorage:{getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,String(v)),removeItem:k=>cache.delete(k)}});
doc.defaultView=win;
Object.defineProperty(globalThis,'navigator',{value:{userAgent:'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',maxTouchPoints:0,platform:'Linux'}});
process.on('uncaughtException',e=>{console.error(e.stack?.slice(0,1800));process.exit(1)});
(async()=>{
 const packed=process.env.KKN_HTML?await require('./offline.cjs')(process.env.KKN_HTML):null;
 const Phaser=(await import(packed?.ids['vendor/phaser-adapter.js']??'phaser')).default;
 const {GameConfig}=await import(packed?.ids['src/config.js']??base+'src/config.js');
 const cfg={...GameConfig,type:Phaser.CANVAS,audio:{noAudio:true},banner:false,scene:GameConfig.scene.slice(1),fps:{target:60,smoothStep:false}};
 const Boot=GameConfig.scene[0];
 const raw=packed?.boot??fs.readFileSync('src/scenes/BootScene.js','utf8');
 const images=packed?.images??Object.fromEntries([...raw.matchAll(/const (\w+) = new URL\('(.+?)', import.meta.url\)/g)].map(m=>[m[1],fileURLToPath(new URL(m[2],base+'src/scenes/BootScene.js'))]));
 const textures=[];
 for(const [,key,name] of raw.matchAll(/this\.load\.image\('(.+?)', (\w+)\)/g))textures.push([key,await loadImage(images[name])]);
 class Harness extends Boot{preload(){}create(){for(const [key,im] of textures)this.textures.addImage(key,im);this.processAllTextures();this.scene.start('TitleScene')}}
 cfg.scene.unshift(Harness);
 let game=new Phaser.Game(cfg);
 await new Promise(r=>setTimeout(r,550));
 console.log('Ready',game.isRunning,game.scene.getScenes(true).map(s=>s.sys.settings.key));
 let clock=performance.now();const step=(n=1)=>{for(let i=0;i<n;i++)game.step(clock+=tick,tick)};
 const shot=name=>{const folder=process.env.KKN_SHOTS;
   if (!folder) return;
   fs.mkdirSync(folder,{recursive:true});
   fs.writeFileSync(require('node:path').join(folder,name+'.png'),game.canvas.toBuffer('image/png'))};
 step(4);shot('title');
 // For automated input runs avoid encoding thousands of unseen frames.
 // Screenshots and texture pixel checks still use the native canvas.
 if(process.env.KKN_FAST && !process.env.KKN_SHOTS)game.scene.render=()=>{game.scene.isProcessing=false;};
 game.scene.stop('TitleScene');game.scene.start('GameScene',{level:+process.env.LVL||1,mode:'practice'});step(40);
 const s=game.scene.getScene('GameScene'),p=s.player;
 console.log('state',p.x,p.y,p.body.bottom,p.motionState);shot('test');
 if(process.argv[2])await require(require('node:path').resolve(process.argv[2]))({game,s,p,step,shot,Phaser,base});
 process.exit(0)
})()
