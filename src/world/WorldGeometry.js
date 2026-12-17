import { terrain,framing } from "kkn:src/world/Geometry.js";
import { installLandscape } from "kkn:src/world/Landscape.js";

export function createBackground(scene) {
  const key=scene.levelConfig.bgKey;
  const image=scene.textures.get(key).getSourceImage();
  const frame=framing(image.width,image.height,scene.levelWidth);
  scene.panorama=scene.add.image(0,frame.y,key).setOrigin(0).setScale(frame.scale)
    .setScrollFactor(frame.factor,0).setTint(scene.levelConfig.ambientColor??0xffffff).setDepth(0);
  // Ambient fireflies stay behind the interaction plane.
  const hue=[0,0xffe990,0x90efdc,0xff9570][scene.currentLevel];
  for(let i=0;i<Math.ceil(scene.levelWidth/157);i++){
    const y=190+(i*43%192),x=(i*157)%scene.levelWidth;
    const mote=scene.add.rectangle(x,y,i%3===0?2:1,2,hue,.63).setDepth(1);
    scene.tweens.add({targets:mote,x:x+12,y:y-23,alpha:.1,duration:1800+i%7*350,delay:i%9*130,yoyo:true,repeat:-1});
  }
}
export function addSolid(scene,b) {
  const body=scene.add.rectangle(b.left+b.w/2,b.top+b.h/2,b.w,b.h,0,0);
  scene.physics.add.existing(body,true);
  body.terrainKind=b.kind;
  scene.platforms.add(body);
  return body;
}
export function createPlatforms(scene) {
  scene.platforms=scene.physics.add.staticGroup();
  scene.geometry=terrain(scene.levelConfig);
  for (const box of [...scene.geometry.floors,...scene.geometry.ledges])addSolid(scene,box);
  installLandscape(scene);
}
export function createGoal(scene){
  const {goalX:x,goalY:y}=scene.levelConfig;
  scene.posko=scene.add.image(x,y+8,'posko').setOrigin(.5,1).setDisplaySize(182,106).setDepth(3);
  scene.poskoGoalZone=scene.add.zone(x,y-49,80,94);
  scene.physics.add.existing(scene.poskoGoalZone,true);
  scene.add.text(x,y-119,'POSKO KKN',{fontFamily:'Georgia,serif',fontSize:'13px',color:'#ffe1a0',
    backgroundColor:'#151523',padding:{x:10,y:4}}).setOrigin(.5).setDepth(4);
}
